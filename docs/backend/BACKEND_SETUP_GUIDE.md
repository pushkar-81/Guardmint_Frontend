# Backend Setup Guide

## 1. Production backend (Supabase + Start server functions)

### Prerequisites

- Supabase project
- Workbench environment variables from [../frontend/FRONTEND_SETUP_GUIDE.md](../frontend/FRONTEND_SETUP_GUIDE.md)
- Ability to run SQL migrations

### Installation

The backend is not a separate process. Install and run the workbench. Server functions run inside the TanStack Start server.

### Database configuration

1. Apply migrations `0000` through `0006` in order.
2. Create private bucket `evidence`.
3. Confirm storage policies from `0000`.
4. Confirm Auth providers required by the sign-in page: email, and the Lovable/Google flow used in the hosted environment.

### Seed data

Demo seed is included in `0000`. No separate seed script exists.

### Local execution

```bash
cd guardmint_frontend
npm install
npm run dev
```

### Troubleshooting

See [../maintenance/TROUBLESHOOTING.md](../maintenance/TROUBLESHOOTING.md).

## 2. NestJS starter

### Prerequisites

- Node.js
- npm

### Installation

```bash
cd guardmint_backend
npm install
```

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `PORT` | No | Listen port; default 3000 |

No database URL is read by the NestJS source.

### Local execution

```bash
npm run start:dev
```

Then `GET http://localhost:3000/` returns `Hello World!`.

### Tests

```bash
npm test
npm run test:e2e
```

### Build

```bash
npm run build
npm run start:prod
```

This service is not required to run the GuardMint workbench.
