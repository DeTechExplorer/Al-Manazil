# Security

How Al-Manazil protects accounts and data, and where each protection lives in the code. `npm run test:security` in `server/` checks most of these against a running API, and CI runs it on every pull request.

## Accounts and login

- Passwords are hashed with bcrypt and must be 8 to 128 characters with an upper case letter, a lower case letter and a number (`server/utils/passwords.js`).
- Sign-up and password reset codes are 6 random digits from `crypto.randomInt`. They expire after 10 minutes, allow 5 attempts, are stored as HMAC-SHA256 hashes rather than plain text, and are compared in constant time (`server/utils/codes.js`).
- Tenants and landlords both confirm their email with a code before the account is created. The code must have been sent in the last 30 minutes.
- Login gives the same answer for a wrong email and a wrong password. Unknown emails still go through a bcrypt compare, so the response time doesn't reveal which accounts exist.
- Password reset gives the same answer whether or not the account exists.
- Rate limits per IP address and email, over 15 minutes: 10 failed logins, 5 code requests and 10 code checks (`server/middleware/rateLimits.js`).

## Sessions

- Login tokens are JSON Web Tokens signed with HS256, valid for 24 hours. Tokens using any other algorithm are rejected (`server/utils/generateToken.js`, `server/middleware/authMiddleware.js`).
- Every request re-checks the account, so closed accounts and tokens issued before a password change stop working straight away.
- The server won't start unless `JWT_SECRET` is at least 32 characters and isn't the example value (`server/server.js`).
- The token is sent in the `Authorization` header, not a cookie, so browsers can't attach it to requests from other sites (no CSRF exposure).

## Data access

- Every SQL query uses placeholders (`$1`, `$2`). No query is built from user input.
- The user ID always comes from the verified token, never from the request, and queries check ownership. For example, a lease is only returned to its own tenant or landlord.

## Requests and uploads

- Request bodies are limited to 100 KB, except the two photo upload routes, which allow 10 MB (`server/server.js`).
- Property photos must be JPEG, PNG or WebP and 5 MB or smaller. Complaint photos are limited to 5 images under 3 MB each.
- Messages and complaint text have length limits.
- Unexpected errors return a plain "Server error". Details only go to the server log.

## HTTP headers

- API: Helmet sets a Content Security Policy, HSTS, `X-Frame-Options`, `X-Content-Type-Options` and other headers, `X-Powered-By` is removed, and responses send `Cache-Control: no-store` so personal data isn't cached.
- CORS only allows the site set in `FRONTEND_URL`.
- Website: the production build adds a Content Security Policy that only allows scripts from the site itself, images from the site and Cloudinary, and API calls to the configured API (`manazil-client/vite.config.js`). On Vercel, `manazil-client/vercel.json` adds anti-framing, `nosniff`, referrer, permissions and HSTS headers.

## Services and secrets

- The rent model service sends no CORS headers, so browsers on other sites can't call it. Run it on 127.0.0.1 so only the API can reach it.
- The local database port is only opened on 127.0.0.1 (`docker-compose.yml`).
- `.env` files, keys and certificates are ignored by git. The example env files only hold placeholders.
- `npm audit` runs in CI for the server and the website and fails on high-severity issues.
