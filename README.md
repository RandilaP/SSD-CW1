# Phantasmagoria Alumni Engagement API

Express.js + MySQL REST API for alumni profiles, blind bidding, featured alumnus scheduling, and client analytics.

## Architecture

- Pattern: MVC (controllers, models, routes, services, middleware)
- Stack: Express, MySQL, session token auth, Swagger, node-cron
- API style: JSON, client-agnostic

## Quick Start

1. Copy `.env.example` to `.env` and edit credentials.
2. Install dependencies:
   - `npm install`
3. Run migration:
   - `npm run migrate`
4. Optional seed:
   - `npm run seed`
5. Start app:
   - `npm run dev`
6. Optional API smoke test (server running):
   - `npm run smoke`

## Running Locally

1. Copy `.env.example` to `.env`.
2. Set the MySQL connection values in `.env`.
3. Run `npm install`.
4. Run `npm run migrate`.
5. Run `npm run seed`.
6. Start the server with `npm run dev`.
7. Open `http://localhost:3000/api-docs`.
8. Optionally run `npm run smoke` to verify the main flow.

## API Entry Points

- Health: `GET /api/health`
- Swagger UI: `GET /api-docs` (alias: `GET /api/docs`)
- OpenAPI JSON: `GET /api/openapi.json`

## Feature Coverage

- Email registration with university-domain validation
- Email verification flow
- Session-based login/logout with timeout
- Password reset flow
- Alumni profile with biography, LinkedIn, image upload
- Degrees, certifications, licences, short courses, employment history
- Profile item edit/delete endpoints
- Blind bidding with WINNING/LOSING feedback only
- Increase-only bid updates
- Monthly feature limit rule (3, optional 4th with event participation) with remaining slots
- Daily winner selection at 6 PM
- Featured profile activation at midnight
- Email notification outbox for verification, resets, bid status, and winners
- Client token issue/revoke and usage statistics

## Important Notes

- By default, routes under `/api/clients` and `/api/admin` require admin role.
- Seed includes one admin user with email `admin@eastminster.ac.uk` and password `Admin#123456`.
- Admin-only endpoint for creating more admins: `POST /api/admin/admins`.
- AR client access path: `GET /api/client/featured/today` with header `x-api-token`.
- If you already created the database before the latest seed change, rerun `npm run seed` after `npm run migrate` so the admin password is refreshed.

## Sample Credentials

- Admin account:
  - Email: `admin@eastminster.ac.uk`
  - Password: `Admin#123456`
- AR client token:
  - Create one through `POST /api/clients/{id}/tokens` after logging in as admin.

## API Usage

The main API groups are:

- Authentication: register, verify email, login, logout, password reset
- Profile management: profile details, qualifications, employment, image upload
- Bidding: place bid, increase bid, check bid status
- Featured alumnus: public featured endpoint and client-token endpoint
- Admin tools: client management, statistics, notifications, scheduled jobs
