# Golf4Good

> A hackathon-ready golf impact platform where subscriptions power charity funding, score tracking, and prize-draw participation.

## Submission Snapshot

**Theme:** Sport + social impact + gamified subscriptions  
**Product:** Golf4Good  
**Built With:** Next.js 16, React 19, TypeScript, MongoDB, Stripe, Nodemailer, Tailwind CSS  
**Core Idea:** Turn every golf subscription into a recurring charity contribution and an entry into community prize draws.

---

## Problem We Chose

Golf communities generate strong engagement, repeat participation, and loyal memberships, but those same systems rarely connect everyday play with measurable social impact.

We wanted to solve three problems together:

1. Make golf participation feel more meaningful.
2. Give charities a recurring and transparent funding channel.
3. Create a fun incentive layer so users stay active instead of donating once and disappearing.

---

## Our Solution

Golf4Good is a full-stack platform where a golfer can:

- sign up and choose a charity,
- activate a monthly or yearly subscription,
- allocate a percentage of their payment toward impact,
- log golf scores over time,
- automatically participate in draw-based winnings,
- and manage their charity + subscription journey from a personal dashboard.

At the same time, admins can:

- create and publish draws,
- manage charity partners,
- review users and payouts,
- monitor total donations, participation, and prize pool analytics.

This gives us a system that blends:

- recurring revenue,
- transparent contribution routing,
- community engagement,
- and measurable platform operations.

---

## What We Built

### 1. Public landing experience

We designed a custom branded homepage for Golf4Good that introduces:

- the platform vision,
- featured charity partners,
- the subscription-to-impact workflow,
- and clear calls to action for signup and login.

### 2. Authentication system

We implemented:

- user signup,
- secure password hashing using `bcryptjs`,
- JWT-based login,
- protected user/admin flows based on role.

### 3. Subscription + payment flow

Users can:

- select a monthly or yearly plan,
- choose a charity beneficiary,
- define their contribution percentage,
- proceed through Stripe Checkout,
- and return to the dashboard after successful payment.

We also built a test-mode fallback so the platform can still be demonstrated even when Stripe live configuration is unavailable.

### 4. Charity contribution engine

The app calculates charity contributions from the subscription plan and the chosen contribution percentage.

- Monthly plan price: `$9.99`
- Yearly plan price: `$99`
- Minimum contribution percentage: `10%`

On successful renewals/payments, the selected charity's total donation amount is updated in the database.

### 5. User dashboard

The user dashboard supports:

- viewing subscription status,
- seeing assigned charity and allocation,
- checking draw participation summary,
- tracking total winnings,
- adding and editing golf scores,
- making direct donations,
- uploading winning proof for verification.

### 6. Score tracking system

Users can log golf scores over time, and those scores become part of the draw participation logic.

This creates a gameplay loop:

- pay subscription,
- log performance,
- qualify through participation,
- win through the draw engine.

### 7. Draw generation engine

Admins can create draws in two modes:

- `random`: generates 5 random numbers between 1 and 45
- `algorithmic`: generates 5 least-frequent scores from active-user score history

The system then:

- compares draw numbers against active user scores,
- finds 3-match, 4-match, and 5-match winners,
- computes prize pool allocations,
- stores simulated draws before publishing.

### 8. Prize pool logic

We implemented prize distribution logic with tier-based sharing:

- `40%` for 5-match winners
- `35%` for 4-match winners
- `25%` for 3-match winners

The prize pool is derived from active subscriptions using `PRIZE_POOL_SHARE` and supports jackpot rollover if a previous 5-match jackpot was not won.

### 9. Draw publishing + winner notifications

When an admin publishes a simulated draw, the system:

- creates winning records for users,
- stores amount and tier,
- marks them for verification,
- sends winner notification emails.

### 10. Admin control panel

We built a multi-section admin dashboard for:

- analytics overview,
- draw operations,
- charity management,
- user/personnel management,
- winnings review and payout handling.

Admins can:

- create draws,
- publish draws,
- add/edit/delete charities,
- inspect user subscriptions,
- change roles,
- update user scores and charity assignment,
- approve/reject proof submissions,
- mark winnings as paid.

### 11. Charity directory

The charity directory supports:

- browsing all partners,
- searching by keyword,
- filtering by category,
- viewing individual charity pages,
- seeing total donations and timeline events.

### 12. Deployment-ready split setup

We prepared the project for:

- frontend deployment on Vercel,
- backend/API deployment on Render,
- shared environment-based API routing,
- CORS handling for split hosting.

---

## End-to-End User Flow

### User journey

1. Open the homepage and understand the Golf4Good concept.
2. Sign up with email, password, charity, contribution percentage, and plan.
3. Start subscription through Stripe Checkout or demo test flow.
4. Log in with JWT-authenticated access.
5. Access the dashboard.
6. Track golf scores.
7. Monitor charity impact and draw participation.
8. Receive winnings if matched in a published draw.
9. Upload proof for admin verification.

### Admin journey

1. Log in as admin.
2. Open the admin dashboard.
3. Create a draw in random or algorithmic mode.
4. Review simulated prize pool and winners.
5. Publish the draw.
6. Manage charities and user records.
7. Review submitted winnings proof.
8. Approve, reject, or mark payouts as paid.

---

## How The System Works Internally

### Subscription logic

- User subscriptions are stored with `plan`, `status`, `startDate`, `endDate`, and Stripe IDs.
- Status values include: `pending`, `active`, `cancelled`, `lapsed`.
- Subscription duration is calculated automatically for monthly and yearly plans.

### Charity allocation logic

- Charity contribution is based on the monthly-equivalent price of the selected plan.
- Example: yearly subscriptions are normalized to a monthly equivalent before contribution math.
- The selected charity's `totalDonations` value is incremented after successful payment events.

### Draw logic

- Only active subscribers are considered participants.
- The draw system checks how many user scores match the generated draw numbers.
- Users with 3, 4, or 5 matches are added to their respective winning tiers.

### Publishing logic

- Draws are first created as `simulated`.
- Once approved by admin, they are marked `published`.
- Winning entries are pushed into each winning user's profile.
- Email notifications are triggered for winners.

### Verification logic

- Users can submit proof URLs for winnings.
- Admins review and set status to `approved` or `rejected`.
- Approved/pending winnings can later be marked as `paid`.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4, custom JSX styling |
| Backend | Next.js Route Handlers |
| Database | MongoDB with Mongoose |
| Auth | JWT + bcryptjs |
| Payments | Stripe Checkout + Stripe Webhooks |
| Email | Nodemailer |
| Forms | react-hook-form |
| Deployment | Vercel + Render |

---

## Key Project Structure

```text
src/
  app/
    page.tsx                     -> landing page
    signup/page.tsx              -> signup flow
    login/page.tsx               -> login flow
    dashboard/page.tsx           -> subscriber dashboard
    payment/page.tsx             -> subscription renewal/payment
    charities/page.tsx           -> charity directory
    admin/page.tsx               -> admin control panel
    api/
      auth/                      -> signup, login, payment
      user/                      -> profile, score, donation, winnings proof
      admin/                     -> analytics, user mutation, winning review
      draws/                     -> create/fetch draws, publish draw
      charities/                 -> charity CRUD
      stripe/webhook/            -> Stripe event sync
  lib/
    auth.ts                      -> token auth helpers
    mongodb.ts                   -> DB connection
    subscription.ts              -> pricing + contribution logic
    stripe-config.ts             -> Stripe setup
    payment-mode.ts              -> Stripe/test fallback
    email.ts                     -> winner emails
    models/                      -> User, Draw, Charity schemas
```

---

## Database Models

### User

Stores:

- email and password hash
- role (`subscriber` or `admin`)
- subscription metadata
- selected charity
- contribution percentage
- score history
- winnings history

### Charity

Stores:

- basic partner information
- media, tags, location, category
- timeline events
- aggregate donation amount

### Draw

Stores:

- draw date and mode
- generated numbers
- winner buckets for 3/4/5 matches
- prize pool and jackpot rollover
- per-tier pool values and payout amounts
- simulation/published status

---

## API Features Implemented

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `POST /api/auth/payment`
- `POST /api/stripe/webhook`
- `GET /api/user/profile`
- `POST/PUT /api/user/scores`
- `POST /api/user/donate`
- `PUT /api/user/winnings/[id]/proof`
- `GET/POST /api/draws`
- `PUT /api/draws/[id]/publish`
- `GET/POST /api/charities`
- `PUT/DELETE /api/charities/[id]`
- `GET /api/admin/analytics`
- admin user update/review/payout routes

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Create environment variables

Create a `.env.local` file in the project root and add:

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
NEXT_PUBLIC_DOMAIN=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=
FRONTEND_ORIGIN=http://localhost:3000

USE_STRIPE_CHECKOUT=true
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PRICE_MONTHLY=your_monthly_price_id
STRIPE_PRICE_YEARLY=your_yearly_price_id
STRIPE_WEBHOOK_SECRET=your_webhook_secret

EMAIL_USER=your_email_user
EMAIL_PASS=your_email_password
PRIZE_POOL_SHARE=0.5
```

### 3. Run the development server

```bash
npm run dev
```

### 4. Open the app

Visit:

```text
http://localhost:3000
```

### 5. Optional admin bootstrap

```bash
npm run create-admin
```

---

## Deployment Steps

### Frontend on Vercel

1. Import the repository into Vercel.
2. Use the project root as the app root.
3. Set `NEXT_PUBLIC_API_BASE_URL` to your Render backend URL if you are splitting frontend/backend.
4. Deploy.

### Backend on Render

1. Create a web service from this repository.
2. Use:

```text
Build Command: npm install && npm run build
Start Command: npm run start
```

3. Set backend environment variables:

```text
FRONTEND_ORIGIN=https://your-vercel-frontend.vercel.app
NEXT_PUBLIC_DOMAIN=https://your-vercel-frontend.vercel.app
MONGODB_URI=...
JWT_SECRET=...
USE_STRIPE_CHECKOUT=true
STRIPE_SECRET_KEY=...
STRIPE_PRICE_MONTHLY=...
STRIPE_PRICE_YEARLY=...
STRIPE_WEBHOOK_SECRET=...
EMAIL_USER=...
EMAIL_PASS=...
PRIZE_POOL_SHARE=0.5
```

4. Configure Stripe webhook to point to:

```text
https://your-render-backend.onrender.com/api/stripe/webhook
```

### Suggested deployment order

1. Deploy backend to Render.
2. Copy the Render URL into Vercel as `NEXT_PUBLIC_API_BASE_URL`.
3. Deploy frontend to Vercel.
4. Copy the Vercel URL back into Render as `FRONTEND_ORIGIN` and `NEXT_PUBLIC_DOMAIN`.
5. Redeploy Render.

---

## Hackathon Highlights

### Why this project stands out

- It combines fintech, charity tech, and sports engagement in one product.
- It is not just a landing page; it is a full-stack working workflow.
- It includes both user-facing and admin-facing systems.
- It supports real payments plus a demo-friendly fallback mode.
- It has clear business logic, database modeling, and deployment readiness.

### What makes it demoable

- polished homepage,
- real signup/login flow,
- active dashboard,
- live CRUD for charities,
- draw simulation and publishing,
- analytics view for admins,
- Stripe-ready subscription handling.

---

## Future Improvements

- leaderboard and player ranking system
- image/file upload for winnings proof instead of URL-only proof
- automated scheduled draws
- richer charity verification workflows
- payment history and invoices
- notifications inside the dashboard
- deeper analytics and reporting exports
- stricter frontend/backend separation into dedicated services

---

## Final Summary

Golf4Good is a hackathon-level full-stack platform that turns golf participation into recurring impact.

We built:

- a custom public-facing experience,
- authentication and subscription onboarding,
- Stripe payment integration with webhook processing,
- charity contribution tracking,
- score logging,
- draw simulation + prize distribution,
- winner verification,
- an admin operations dashboard,
- and deployment-ready infrastructure support.

This project is not just a concept mockup. It is a working product foundation with real flows, real backend logic, and a clear path to production expansion.
