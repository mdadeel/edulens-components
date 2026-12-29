# Contributing

Thanks for taking a look. This is a small demo project, so the process is short.

## Set up

1. Use Node 22.22.2, 24.15 or newer (`nvm use` picks up `.nvmrc`).
2. `npm ci` installs exactly what `package-lock.json` lists.
3. `npm run dev` starts the demo.

## Before you open a pull request

Run the same checks CI runs:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

- Work on a branch, not on `main`.
- Keep one change per pull request, and say why in the description.
- Add or update a test when you change behaviour. Test what a student would notice, not markup.
- Keep tutor answers as plain text; never render them as HTML.
- Do not commit secrets or `.env` files. The project needs none.
- Ask before adding a runtime dependency.

## Reporting a problem

Open an issue with what you did, what you expected and what happened, plus the browser and screen size.
