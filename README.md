# LifeOS

A responsive personal workspace with Thai and English menus, Supabase email/password authentication, and per-account cloud storage.

## Deployment

The static site is hosted on GitHub Pages at https://soft1cee.github.io/LifeOS/.

The public Supabase project URL and publishable key are in auth.js. Never put secret or service-role keys in the browser.

The database schema is in lifeos-schema.sql and has been applied to the LifeOS Supabase project. Row-level security restricts workspace access to the signed-in owner.

In Supabase Authentication > URL Configuration, set Site URL to https://soft1cee.github.io/LifeOS/ and add the same URL to Redirect URLs for email confirmation links. Enable the Email provider under Authentication > Providers.

Cloud data is loaded after sign-in and saved on each change. Existing data from the earlier local-only version remains in browser local storage and is not automatically transferred.

Reminders appear while the app is open.
