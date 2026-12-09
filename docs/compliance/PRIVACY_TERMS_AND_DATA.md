# Privacy, Terms, and Data Engineering Review

## Current state

- Persistent application data is stored in `server/data/kissurl.db.json`.
- Passwords are stored as bcrypt hashes.
- JWT bearer tokens and active workspace identifiers are stored in browser local storage.
- Click records contain referrer, device, country, and user-agent values.
- Bio leads collect email addresses.
- Pixel, custom-domain, webhook, and error-branding configuration are available through workspace APIs.

## Required policy work

1. Publish a privacy notice describing collection, purpose, retention, processors, international transfers, rights, and contact details.
2. Publish terms of service and acceptable-use terms for link destinations and webhook use.
3. Define retention and deletion behavior for users, workspaces, links, clicks, leads, and webhook deliveries.
4. Document whether analytics data is pseudonymous or identifiable and the basis for collection.
5. Add a data-processing inventory for hosting, analytics, email, storage, and other third parties.
6. Establish breach-response, deletion-verification, and export procedures.
7. Obtain legal review before enabling tracking pixels or marketing workflows.

## Engineering safeguards

- Keep policy text out of source code and serve versioned policy documents.
- Avoid logging password, JWT, webhook-secret, or personal-data values.
- Minimize click metadata and purge expired or deleted records.
- Add explicit deletion cascades for users and workspaces before adding production persistence.
- Do not treat local JSON storage or localStorage as a production security boundary.

