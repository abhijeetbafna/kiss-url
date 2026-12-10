# CatURL

CatURL is a browser-local React app for creating and managing short links.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The browser-local app does not require the API server.

## Browser-local storage and limits

Links, workspaces, redirects, click activity, and bio pages are saved in this browser's local storage. They do not sync to other devices. A short URL only resolves in a browser profile that has the corresponding local link data; CatURL does not provide public, cross-device redirects in this mode.

Click analytics count visits opened from this browser only. They do not include other people's visits, IP-based location, hourly activity, or UTM attribution. Export links as CSV or JSON for a local backup. Clearing browser storage removes the saved data.

Sign-in, shared analytics, webhooks, and custom-domain routing are not available in browser-local mode.

## Checks

```bash
npm test
npm run lint
npm run build
```
