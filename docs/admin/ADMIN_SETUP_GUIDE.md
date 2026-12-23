# Admin Setup Guide

## 1. Dedicated admin application

There is nothing to install. `admin_gurdmint` is empty.

If a separate admin repository exists outside this workspace, that location is **Not identified in the current repository. Requires confirmation.**

## 2. Using the in-workbench settings surface

1. Set up the workbench using [../frontend/FRONTEND_SETUP_GUIDE.md](../frontend/FRONTEND_SETUP_GUIDE.md).
2. Sign in.
3. Create an organisation through `/app/cases/new`. The creator receives `admin` and `operator`.
4. Open `/app/settings` to edit the organisation and grant roles.

Demo organisation settings remain read-only.

## 3. Environment variables

No admin-specific environment variables exist. Use the workbench Supabase variables.

## 4. Build and local execution

Use the workbench commands in the frontend setup guide. There is no admin build.
