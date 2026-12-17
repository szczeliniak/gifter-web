# Gifter

Gifter is a client-rendered Vue 3 prototype for thoughtful gift planning. State is ephemeral; the DTOs, seed data, permissions, and mutation logic live in `src/lib/gifter.ts` so the mock API can later be replaced with a Vert.x HTTP REST client.

## Development

Use Node.js and npm.

```sh
git clone <this-repository-url>
cd <repository-name>
npm install
npm run dev
```

Create a production build with `npm run build` and serve it locally with `npm run preview`.
