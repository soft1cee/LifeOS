# LifeOS V2

A responsive personal workspace built with vanilla HTML, CSS and JavaScript. Supabase Auth handles username/password sessions through internal synthetic email identifiers. Private workspace data remains in the existing JSONB table, protected by row-level security.

## Run locally

Serve the repository directory with any static HTTP server. The application has no build step.

For tests, install Node.js 20 or newer, run `npm ci`, then `npm test`.

## Deployment

GitHub Pages can serve the repository root directly. Relative asset paths support project sites such as `/LifeOS/`. This development branch leaves the existing `main` deployment unchanged.

The Supabase URL and publishable key in `auth.js` are public client configuration. Service-role credentials are available only inside Edge Functions. Do not put secret keys in frontend files.

The existing `lifeos_workspaces` and registration rate-limit schemas remain in `lifeos-schema.sql` and `registration-limits.sql`. V2 adds fields inside the existing JSONB document and requires no database migration. The account deletion Edge Function is in `supabase/functions/lifeos-delete-account` and requires a valid session plus current password.

## Data and security

Workspace writes use the previous `updated_at` value as a condition. A concurrent change produces a conflict instead of overwriting another device’s data. The user can export the unsynced document and explicitly reload cloud data to reconcile changes.

Preferences and profile details are stored in the workspace. Passwords are managed by Supabase Auth. Username accounts have no real email recovery channel. Keep passwords in a secure password manager.

Thai holiday data is a configurable 2026 government-office calendar in `calendar.js`. Coverage varies by sector and announcements can change. Review the linked official source annually. Users can add custom holidays.

See [V2 architecture and verification](docs/V2.md) for the phase report and migration plan.
