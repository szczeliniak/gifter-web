# Operations

## Container

Notes on the container described in the README.

The access log of the container holds the path of each request without its query and without the `Referer`, so the tokens of the links from mails stay out of it.

nginx adds the security headers of `docker/security-headers.conf`. The content security policy allows only what the app's own origin serves, so a script, style or font from elsewhere, or an inline one, has to be allowed there.

The backend gets the address of the client in `X-Forwarded-For` and its protocol in `X-Forwarded-Proto`. A client can send both headers itself: nginx appends the address it sees to the list, so only the entries added by proxies you run can be trusted, and it passes a received protocol on. When the container faces clients directly, the backend should rely on neither beyond that last address.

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
