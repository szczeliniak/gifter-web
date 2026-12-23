# Gifter

Gifter is a client-rendered Vue 3 prototype for thoughtful gift planning. WireMock provides one test account and static sample data; see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#mocks-and-the-test-account).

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

## Scripts

| Script            | Purpose                                           |
| ----------------- | ------------------------------------------------- |
| `npm run check`   | Check formatting, lint, types and tests           |
| `npm run test`    | Run the unit tests (`*.test.ts` next to the code) |
| `npm run fix`     | Apply lint and formatting fixes                   |
| `npm run build`   | Type-check and create a production build          |
| `npm run preview` | Serve the production build locally                |

## Documentation

| File                                         | Contents                                                                      |
| -------------------------------------------- | ----------------------------------------------------------------------------- |
| [docs/PRODUCT.md](docs/PRODUCT.md)           | What the product is meant to do                                               |
| [docs/openapi.yaml](docs/openapi.yaml)       | The contract of the backend                                                   |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Project layout, forms, routing, styling, and the mocks with the test account  |
| [docs/OPERATIONS.md](docs/OPERATIONS.md)     | The container's logging and headers, continuous integration, the Docker image |
