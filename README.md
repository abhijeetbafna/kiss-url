# CatURL

CatURL is a browser-local React app for creating and managing short links.

## Run locally

```bash
npm install
npm run dev
```

Open the Vite URL shown in the terminal. The browser-local app does not require the API server.

The public landing page is `/`. Choose **Open workspace** to use the dashboard at `/?view=workspace`.

## Dashboard overview

The overview summarizes links and click counts stored in the active browser workspace. Its chart groups recorded clicks by day for the last seven days, and the top-links panel ranks links by their locally stored click totals. The local URL safety review uses heuristics only; it does not check whether a destination is online or safe.

## Browser-local storage and limits

Links, workspaces, redirects, click activity, and bio pages are saved in this browser's local storage. They do not sync to other devices. A short URL only resolves in a browser profile that has the corresponding local link data; CatURL does not provide public, cross-device redirects in this mode.

Click analytics count visits opened from this browser only. They do not include other people's visits, IP-based location, hourly activity, or UTM attribution.

Use **Encrypted backup & restore** in the footer to transfer a snapshot between browsers. Encryption runs in the browser; the `.caturl` file is downloaded locally and can be moved by USB or another method you trust. Use the same passphrase to restore it, and keep that passphrase separate from the file. This is manual transfer, not live sync, and CatURL cannot recover a lost passphrase. CSV and JSON exports are unencrypted. Clearing browser storage removes the local copy.

Sign-in, shared analytics, webhooks, and custom-domain routing are not available in browser-local mode.

## Checks

```bash
npm test
npm run lint
npm run build
```
