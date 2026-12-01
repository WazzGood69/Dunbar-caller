# Dunbar Caller security service

This branch adds the server-side authentication foundation for the two-password decoy design.

## Implemented in this branch

- Argon2id password hashes for the real and decoy passwords; plaintext passwords are never stored.
- Login resolves to real or decoy mode and returns only the corresponding opaque vault identifier.
- Server-side PostgreSQL sessions with random opaque HttpOnly, Secure, SameSite=Strict cookies.
- Logout and lock revoke the current server session.
- Login throttling, exact same-origin checks for state-changing requests, JSON size limits, and baseline HTTP security headers.

## Render configuration

Create a managed PostgreSQL database and set these environment variables on the Render web service:
- DATABASE_URL: PostgreSQL connection string.
- APP_ORIGIN: exact HTTPS app origin, e.g. https://dunbar-caller.onrender.com.
- SESSION_SECRET: a newly generated random secret of at least 32 random bytes; never commit it.

The account API remains disabled until all three values are configured. Tables are created at service startup.

## API routes

- GET /api/security/status
- POST /api/security/register with username, password, decoyPassword
- POST /api/security/login with username, password
- GET /api/security/me
- POST /api/security/logout
- POST /api/security/lock

Both registration passwords must be 12–128 characters and different. Usernames are 3–20 lowercase letters, numbers, or underscores.

## Critical integration status

This commit implements the server authentication service only. The legacy messenger client still stores profile, contacts, and message cache in browser localStorage, and its PeerJS directory/signaling flow is not yet authenticated. The client must be updated to call this API and keep real and decoy data in separate vaults before the decoy login can safely be described as isolating the visible app. Encrypted local storage, authenticated peer registration, end-to-end message encryption, recovery, and independent security review remain required.

A decoy login is not a remote-wipe feature and cannot erase copies already delivered to other devices.
