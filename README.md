# LifeOS

A responsive personal workspace with Thai and English menus, username/password accounts, and private cloud storage.

The static site is hosted at https://soft1cee.github.io/LifeOS/.

## Account setup

Usernames are case-insensitive and contain 3–32 lowercase letters, digits or underscores, starting with a letter. Passwords must be at least 6 characters and at most 72 UTF-8 bytes.

The browser calls the lifeos-register Edge Function for registration. Supabase Auth securely stores password hashes and manages sessions. Internal synthetic email identifiers are generated from usernames. No email delivery or confirmation is required.

The registration function uses server-side credentials and rate limits. Never expose service-role keys in the browser. The public URL and publishable key in auth.js are intended for client use.

The database schemas are in lifeos-schema.sql and registration-limits.sql. Both have been applied to the LifeOS Supabase project. Row-level security restricts workspace access to its owner.

Password recovery is not available. Users should keep their password in a secure password manager.

Cloud data is loaded after sign-in and saved on each change. Data from the earlier local-only version remains in browser local storage and is not automatically transferred.

Reminders appear while the app is open.
