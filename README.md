# Teamwise

Frontend for Teamwise, a team chat and admin app. It covers messaging, channels, team administration, plans, and billing.

Built with React, TypeScript, and Vite.

## Features

- Team chat with files, audio, reactions, reminders, and calls
- Channels, members, and team settings
- Admin dashboard, custom fields, and user profiles
- Plans, subscriptions, and wallet (wallet requires the extended version)
- Real-time updates over Socket.IO

## Requirements

- Node.js 18 or newer
- npm

## Setup

```bash
npm install
npm run dev
```

The dev server runs at [http://localhost:5173](http://localhost:5173).

Create a `.env` file in the project root before starting the app. Do not commit it. Use your own values:

```env
VITE_APP_DEMO_MODE=false
VITE_EXTENDED_VERSION=false
VITE_API_BASE_URL=https://your-api.example.com/api/
VITE_STORAGE_URL=https://your-api.example.com
VITE_SOCKET_URL=https://your-api.example.com
VITE_ADMIN_APP_URL=https://your-admin.example.com
VITE_STRIPE_PUBLISHABLE_KEY=
VITE_STORAGE_SECRET_KEY=
```

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | REST API base URL |
| `VITE_STORAGE_URL` | Base URL for uploaded files and images |
| `VITE_SOCKET_URL` | Socket.IO server URL |
| `VITE_ADMIN_APP_URL` | Admin app URL used when leaving impersonation |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key for adding funds |
| `VITE_STORAGE_SECRET_KEY` | Key used to encrypt values stored in the browser |
| `VITE_EXTENDED_VERSION` | Set to `true` to enable extended features such as the wallet |
| `VITE_APP_DEMO_MODE` | Set to `true` to enable demo OTP behavior |

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Stack

React 19, TypeScript, Vite, React Router, Redux Toolkit, TanStack Query, Socket.IO, Bootstrap, Formik, and Stripe.
