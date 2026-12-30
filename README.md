# StayScape — MERN short-stay booking app

A React + Vite frontend and Express + MongoDB backend for browsing stays, reserving dates, and managing host listings.

## Included features

### Guest
- Browse and search listings; view listing details and reviews.
- Create reservations with date-overlap checks and a guest-count limit.
- View personal booking history and cancel eligible bookings.
- Update profile name/phone and change password after confirming the current password.
- Choose a payment preference. Payment methods other than pay-at-property are **demo placeholders only**; this app does not collect payment credentials or charge money.

### Host
- Create and delete own listings.
- View reservations belonging only to own listings, including limited guest name/email details.
- Confirm, cancel, or mark reservations completed.
- View and respond to reviews on own listings.
- See basic listing/reservation/paid-amount counters.

## Requirements
- Node.js 20.19+ or 22.12+
- MongoDB Atlas or local MongoDB

## Setup

1. Copy `server/.env.example` to `server/.env` and fill in your MongoDB URI and a strong JWT secret.
2. Copy `client/.env.example` to `client/.env`. Set `VITE_API_URL` to your backend API base URL.
3. Install and run the backend:

   ```bash
   cd server
   npm install
   npm start
   ```

4. In another terminal, install and run the frontend:

   ```bash
   cd client
   npm install
   npm run dev
   ```

The backend health endpoint is `GET /api/health`.

## Deployment environment

Backend variables: `PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`.
Frontend variable: `VITE_API_URL` (for example `https://your-backend.example.com/api`).

Set the production frontend URL in `CLIENT_URL`. Never commit `.env` files or credentials.

## Important limitations

- No real payment gateway has been connected. Card, UPI, and net-banking choices are labels for a future integration only.
- Email confirmations and identity-document verification need a trusted email/storage provider and production privacy/security review; they are not implemented in this build.
- Booking overlap checks are application-level checks. For high-traffic production use, add a transactional/atomic reservation strategy and payment/refund reconciliation.
