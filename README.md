# Gifter

Gifter is a client-rendered Vue 3 prototype for thoughtful gift planning. WireMock provides one test account and static sample data. A view loads its data again after a successful write, so with the static data the change does not show up. Reservations are filtered by the backend.

## Development

Use Node.js 22.13 or newer (`.nvmrc` pins 24), npm, and Docker Compose.

```sh
git clone <this-repository-url>
cd <repository-name>
npm install
npm run wiremock:up
npm run dev
```

The Vite development server proxies `/api` requests to WireMock on port `8082`. Stop WireMock with `npm run wiremock:down`.

To run against a real backend, set `API_URL` to its address, in the shell (`API_URL=http://localhost:8080 npm run dev`) or in `.env.local`. `npm run preview` uses the same proxy. The build itself does not contain the address: it calls `/api` on its own origin, so whatever serves it has to route that path to the backend.

## Running in a container

`Dockerfile` builds the app and serves it with nginx, and `docker-compose.app.yml` runs that image next to WireMock. Node.js is not needed on the host.

```sh
docker compose -f docker-compose.yml -f docker-compose.app.yml up -d --build
docker compose -f docker-compose.yml -f docker-compose.app.yml down
```

The app is at `http://localhost:8080`; set `APP_PORT` for another port. Run the first command again after changing the code, as the image holds a production build.

nginx passes `/api` on to `API_URL`, which is read when the container starts and is WireMock by default. To use a backend running on the host, give its address as seen from the container, without a trailing slash: `API_URL=http://host.docker.internal:8081`. Set it for this command only: a `localhost` address left in the shell for `npm run dev` points at the container itself. Without Compose the variable is required:

```sh
docker build -t gifter-web .
docker run -p 8080:80 -e API_URL=https://api.example.com gifter-web
```

The access log of the container holds the path of each request without its query and without the `Referer`, so the tokens of the links from mails stay out of it.

nginx adds the security headers of `docker/security-headers.conf`. The content security policy allows only what the app's own origin serves, so a script, style or font from elsewhere, or an inline one, has to be allowed there.

The backend gets the address of the client in `X-Forwarded-For` and its protocol in `X-Forwarded-Proto`. A client can send both headers itself: nginx appends the address it sees to the list, so only the entries added by proxies you run can be trusted, and it passes a received protocol on. When the container faces clients directly, the backend should rely on neither beyond that last address.

## Trying the prototype

### Test account

Sign in with `alex@example.com` and `gifter-demo` (the account the mocks accept). Only one test account is available; there is no account selector. `POST /api/auth/login` returns Alex's profile and a demo JWT. The profile and token are saved in local storage. The HTTP client sends the token as `Authorization: Bearer <token>` with every protected request, and a `401` response ends the session. WireMock matches the fixed token; it does not cryptographically validate JWTs.

### Registration and passwords

- Registration at `/register` is mocked: it creates no account, and no mail is sent either. Registering `alex@example.com` gets the `409` of a taken address.
- To try the verification, open `/verify-email?token=demo-verification-token`, the only token the mock accepts.
- Signing in as `new@example.com` (any password) gets the `403` of an unverified account, and the sign-in page then offers to send the link again.
- A forgotten password is requested at `/forgot-password`, linked from the sign-in page; no mail is sent and no password changes. To try the new password form, open `/reset-password?token=demo-reset-token`.

### Friends and profile

- Friend profiles are included in the `/api/friends` and `/api/friends/requests` responses. A friend's wishlist starts with their name, description and the number of gifts received and given.
- A friend is removed with the button on their card, after a confirmation.
- A sent invitation can be mailed again (`POST /api/friends/requests/{id}/resend`). The backend allows it once an hour; the app says so on `409`. The mock always accepts it.
- The own profile is at `/profile`, reached through the name in the navigation; opening it loads `GET /api/users/{id}` and takes over a changed name and color.
- The name, color and description can be edited there; after `PUT /api/users/{id}` the profile is loaded again. The mocks are static, so the saved change does not show up.
- The password can be changed there too, which signs out; the mock accepts only `gifter-demo` as the current one.
- The account can be deleted there after confirming with the password; with the mock the demo account stays.

### Reservations and dates

Reservation dates in the mocks are templated relative to the current day, so the sample data covers active, pending and expired reservations at any time. The date dialog starts at the date of the reservation, or at today when there is none or it has passed. Days are counted in the `Europe/Warsaw` time zone, wherever the browser is.

## Documentation

[PRODUCT.md](PRODUCT.md) records what the product is meant to do. Update it when a decision changes.

[API.md](API.md) describes the endpoints, response shapes, capabilities and status codes that a backend has to provide. Keep it in step with `src/lib/gifter/` and the mocks.

[ROADMAP.md](ROADMAP.md) lists what is done and what is left to do (in Polish).

## Mocks

WireMock request mappings and inline response bodies live in `wiremock/mappings/`. A protected request without the valid token gets `401`; an unmapped request with it gets `404`. Error mocks carry the body of the backend, `{"error": "<name of the status>"}`, and `WRONG_PASSWORD` mocks add its `code`. A `429` or `503` shows the wait from `Retry-After` in a toast, whichever operation was refused. The token is checked only by `unauthorized.json`, which has the highest priority, so the path of a new protected endpoint has to be covered by its pattern.

## Scripts

| Script            | Purpose                                           |
| ----------------- | ------------------------------------------------- |
| `npm run check`   | Check formatting, lint, types and tests           |
| `npm run test`    | Run the unit tests (`*.test.ts` next to the code) |
| `npm run fix`     | Apply lint and formatting fixes                   |
| `npm run build`   | Type-check and create a production build          |
| `npm run preview` | Serve the production build locally                |

## Continuous integration

GitHub Actions runs `.github/workflows/check.yml` after a push to any branch and for a published release:

| Job     | What it does                                                                       |
| ------- | ---------------------------------------------------------------------------------- |
| `check` | `npm ci`, `npm run check` and `npm run build` on the Node version of `.nvmrc`      |
| `image` | Runs after `check` passes, builds the Docker image and, for some events, pushes it |

A newer push to the same branch cancels the run in progress.

### Docker image

The image is published to Docker Hub as `<username>/gifter-web`, for `linux/amd64`:

| Event             | Tags of the image                       |
| ----------------- | --------------------------------------- |
| push to `main`    | `main`                                  |
| published release | the Git tag of the release and `latest` |
| push elsewhere    | built only, not published               |

Publishing needs two secrets, added under **Settings → Secrets and variables → Actions** of the repository:

- `DOCKERHUB_USERNAME`: the Docker Hub user,
- `DOCKERHUB_TOKEN`: an access token of that user that may write.

For a private image, create the `gifter-web` repository on Docker Hub before the first push.

To release a version, publish a GitHub release with a new tag, such as `v1.2.0`; the tag must not contain `/` or `+`, which an image tag cannot hold. A saved draft publishes nothing. `latest` follows the release published last, also when it is a pre-release or a fix of an older version.

A published image runs like a locally built one:

```sh
docker run -p 8080:80 -e API_URL=https://api.example.com <username>/gifter-web:latest
```

### Dependency updates

Dependabot (`.github/dependabot.yml`) looks every week for updates of the npm packages, the GitHub actions and the images in `Dockerfile` and Compose. It leaves a new Node major in `Dockerfile` out, which is taken together with `.nvmrc`.

## Project layout

| Path                  | Contents                                                                 |
| --------------------- | ------------------------------------------------------------------------ |
| `src/views/`          | One component per route                                                  |
| `src/layouts/`        | Shells: navigation for signed-in pages, story panel for guest pages      |
| `src/components/`     | Shared UI: sidebar, buttons, cards, dialogs, loading and error states    |
| `src/composables/`    | Session, date, async and mutation state, page logic                      |
| `src/services/api.ts` | API client instance and `withFeedback`, which reports outcomes in toasts |
| `src/lib/gifter/`     | HTTP client, DTOs and date helpers                                       |
| `src/lib/validation/` | `zod/mini` rules of the forms and the schema adapter for VeeValidate     |
| `src/lib/routes.ts`   | Route helpers, such as the link to a friend's wishlist                   |
| `src/lib/storage.ts`  | `localStorage` access that tolerates blocked storage                     |
| `src/lib/tones.ts`    | Tailwind classes of the pastel colours shared by avatars and icons       |
| `src/lib/toast.ts`    | Toast message state and the element toasts are rendered in               |
| `src/lib/icons.ts`    | Path data of the outline icons drawn by `AppIcon`                        |
| `src/i18n/`           | English and Polish messages                                              |

Views load data through `useAsyncResource`, which loads again when the `source` it is given changes and can `refresh` behind the data on screen, and show loading, error and retry through `ResourceState`. Lists that the backend pages (friends, received requests, wishlists, reservations, history) go through `usePagedResource`, which asks for 50 entries at a time: a `LoadMoreButton` under the list appends the next page, and a reload after a write fetches again every page that is on screen. Writes go through `useMutation`, which sends the request, reports the outcome in a toast, reloads the data on success and blocks a second submission while one is pending. The button that started a write shows a spinner and is blocked (`loading` on `AppButton`). Dialogs with a form use `FormDialog`, and every text field is wrapped in `FormField`, which carries the field styles and ties an error message to its control; a password being chosen uses `NewPasswordField`. Guest pages build their title and form with `AuthHeading` and `AuthForm`.

## Forms

Every form is checked by the app with VeeValidate and `zod/mini`, not by the browser: on submit, and then with every change of a field that has an error. A failed submit moves focus to the first such field, found by the `aria-invalid` that `v-bind="field"` sets. To add one:

1. Describe the values with a schema built from the rules in `src/lib/validation/`, and pass it with the initial values to `useValidatedForm`. Import from `zod/mini`, which keeps the bundle small.
2. Bind each control with `v-model` to `model(name)`, and give its `FormField` `:error="error(name)"` and `v-bind="field"`.
3. Put the fields in `FormDialog` or `AuthForm` and handle their `submit` with `submitter(...)`, which gets the values as the schema returns them, e.g. trimmed.
4. Report what only the backend can tell with `reject(name, key)`.

The message of a rule is an i18n key, so a new rule needs its text in `en.json` and `pl.json`. A test that submits a form has to wait with `flushValidation()` from `src/lib/validation/testing.ts`, as VeeValidate checks a few milliseconds later.

## Routing

A route sets the tab title with `meta.title`, and the signed-in layout moves focus to the content when the page changes.

The signed-in user's wishlist is at `/wishlist` and a friend's at `/users/{userId}/wishlist`; both use `WishlistView`.

Routes carry `requiresAuth` or `guestOnly` in their `meta`. The router guard checks them on navigation and `App.vue` applies them when the session starts or ends while a page is open, so views never redirect on their own. A guest who opens a protected page, or whose session expires on one, returns to it after signing in: the address is kept in `?redirect=`. A sign-out keeps nothing, and it asks the backend to end the login (`POST /api/auth/logout`); when that request fails, the user is signed out in the app all the same. When another account takes over the session without a sign-out in between, the signed-in layout loads the page again. The dashboard and sign-in page load with the app; the other views load on demand. When the file of such a view cannot be downloaded, e.g. after a new deployment replaced it, the router loads the whole page at the requested address.

## UI and styling

Styling uses Tailwind utilities in the components. Theme colors, shadows, fonts and breakpoints are defined in `src/styles.css`: `max-md:` applies up to 760px, `max-lg:` up to 1100px and `xl:` from 1500px. Body text uses `text-2xs`, `text-xs`, `text-sm` and `text-md` (12 to 15px), which replace Tailwind's default text scale; one-off heading sizes are written inline.

Colour pairs used for text keep a contrast of at least 4.5:1, and the edges of form controls 3:1.

Messages shown next to a number have `.one` and `.many` forms in both languages, and Polish also `.few`; `plural(key, count)` picks one with `Intl.PluralRules`.
