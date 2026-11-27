# YegnaBet — Room Rental Platform

YegnaBet is a full-stack, mobile-first room rental marketplace for Ethiopia. It connects **renters** looking for a place to live with **room owners** who list their properties, all moderated by **admins** who approve users and listings before they go live. Approved listings are automatically broadcast to a public Telegram channel, and the platform ships with a companion **React Native (Expo) mobile app** that shares the same backend.

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Key Features](#key-features)
4. [User Roles & Approval Workflow](#user-roles--approval-workflow)
5. [Architecture](#architecture)
6. [Database Schema](#database-schema)
7. [Authentication & Authorization](#authentication--authorization)
8. [Telegram Integration](#telegram-integration)
9. [Internationalization (i18n)](#internationalization-i18n)
10. [Design System](#design-system)
11. [Project Structure](#project-structure)
12. [Mobile App (Expo)](#mobile-app-expo)
13. [Local Development](#local-development)
14. [Deployment](#deployment)

---

## Overview

YegnaBet solves three problems for the Ethiopian rental market:

- **Trust** — every user and every listing is manually approved by an admin before it becomes visible or actionable.
- **Discovery** — approved listings are surfaced on the web, on mobile, and pushed automatically to a Telegram channel (`@hibret_tech`) with photos, price, owner contact, and a deep link back to the listing.
- **Accessibility** — the UI is mobile-first with a bottom nav, and the entire experience is translated into **English, Amharic (አማርኛ), Oromo (Afaan Oromoo), Tigrigna (ትግርኛ), and Sidamo (Sidaamu Afoo)**.

---

## Tech Stack

**Frontend (Web)**
- React 18 + Vite 5 + TypeScript 5
- Tailwind CSS v3 + shadcn/ui component library
- React Router v6
- TanStack Query for server state
- react-hook-form + Zod for forms and validation
- i18next + react-i18next for translations

**Backend (Lovable Cloud / Supabase)**
- Postgres database with Row Level Security
- Supabase Auth (email + password)
- Supabase Storage for room images
- Supabase Realtime for live notifications
- Deno Edge Functions for Telegram posting

**Mobile**
- React Native + Expo + TypeScript
- React Navigation (bottom tabs + stack)
- expo-secure-store for auth tokens
- expo-image-picker for photo uploads
- Same Supabase backend as the web app

---

## Key Features

### For Renters
- Browse **approved** room listings with photos, price, size, rooms, bathrooms, facilities
- Search & filter by city, price range, size, room count, and facilities
- Favorite/save listings for later
- View listing detail with owner name and phone, image gallery, and a Web-Share/clipboard share button
- Real-time in-app notifications
- Referral program — every user gets a unique code; successful referrals grant reward credits
- **In-app messaging** — chat with an owner from any listing (`/messages`), live updates
- **Schedule viewings** — request a visit date/time from the room page
- **Report listings** — flag suspicious or wrong listings for admin review
- **Map view** — toggle Grid / Map on Browse Rooms; each listing shows its location on a map (Leaflet + OpenStreetMap)
- Paginated browsing ("Load more", 24 per page) with filters applied in the database

### For Room Owners
- Register as an owner and wait for admin approval
- Owner dashboard to create, edit, delete their room listings
- Multi-image upload with per-image descriptions (via Supabase Storage)
- Track listing status (pending / approved / rejected)
- Receive real-time notifications when admins act on their listings
- **Viewing requests** tab — accept or decline renter visit requests
- **Boosts** tab — feature a listing (top placement + "Featured" badge) until an expiry date
- Set map coordinates for each listing

### For Admins
- Admin dashboard with platform statistics
- User management — approve/reject pending user registrations
- Listing management — approve/reject pending rooms; approval auto-posts to Telegram
- Referral analytics — top referrers and conversion tracking
- Admin can override and manage any user or listing
- **Reports moderation** — review, resolve, or dismiss reported listings

### Platform-Wide
- **Automatic Telegram posting** on room approval (photos + caption + inline buttons for "View Details" and "Call Owner")
- **Multi-language** — English, Amharic, Afaan Oromoo, Tigrigna, Sidaamu Afoo. Navigation, home page, search, room cards, browse page, footer and buttons all switch to the chosen language; owner-written listing content (titles, descriptions) stays as written. Choice is remembered on the device.
- **Currency** shown in Birr
- **Scalability** — single realtime notification channel per user, server-side filtering & pagination, query caching (60s), database indexes on all hot tables
- **Default image fallback** — listings without uploaded photos get a stable default image chosen by room count
- **Mobile-first UI** with a persistent bottom nav on small screens

---

## User Roles & Approval Workflow

Three roles, stored in a dedicated `user_roles` table (never on `profiles`) to prevent privilege escalation:

- `admin` — full platform control
- `owner` — can list rooms (after admin approval)
- `renter` — can browse, favorite, and contact owners (after admin approval)

**Strict approval flow:**
1. User signs up → profile row created with `status = 'pending'`.
2. Admin reviews in the Admin Dashboard → sets status to `approved` or `rejected`.
3. Only approved owners can create listings; every new listing starts as `pending`.
4. Admin approves the listing → it becomes visible to renters **and** is posted to the Telegram channel.

Role resolution in `useAuth` prioritizes `admin` > `owner` > `renter` when a user has more than one role.

---

## Architecture

```text
┌──────────────┐        ┌──────────────┐        ┌─────────────────┐
│  Web (Vite)  │        │  Mobile (RN) │        │ Telegram Channel│
│  React + TS  │        │  Expo + TS   │        │  @hibret_tech   │
└──────┬───────┘        └──────┬───────┘        └────────▲────────┘
       │                       │                         │
       │  supabase-js          │  supabase-js            │
       │                       │                         │
       └───────────┬───────────┘                         │
                   ▼                                     │
        ┌────────────────────────┐                       │
        │   Lovable Cloud        │  edge function        │
        │   (Supabase)           │  post-room-to-telegram├───────┘
        │  • Postgres + RLS      │                       │
        │  • Auth                │                       │
        │  • Storage (images)    │                       │
        │  • Realtime            │                       │
        │  • Edge Functions      │                       │
        └────────────────────────┘
```

---

## Database Schema

Core tables (all in `public`, all with RLS enabled and explicit `GRANT`s):

- **`profiles`** — one row per auth user; name, phone, avatar, `status` (pending/approved/rejected).
- **`user_roles`** — `(user_id, role)` where `role` is the `app_role` enum (`admin` | `owner` | `renter`). Read through the `has_role(_user_id, _role)` security-definer function to keep RLS non-recursive.
- **`rooms`** — title, description, short_description, price, city, area, size (sqm), rooms_count, bathrooms, facilities (text[]), `status` (pending/approved/rejected), `owner_id`.
- **`room_images`** — `(room_id, url, description, display_order)`; images uploaded to Supabase Storage.
- **`favorites`** — `(user_id, room_id)` join table for wishlist.
- **`referrals`** — tracks `(referrer_id, referred_id, code)`; a DB trigger auto-generates a unique referral code for each new profile.
- **`reward_credits`** — grants (e.g. 7-day featured-listing boost) earned via successful referrals.
- **`notifications`** — per-user notification feed, realtime-enabled.
- **`notification_preferences`** — per-user toggles for notification categories.
- **`conversations`** / **`messages`** — renter↔owner chat threads per room (realtime).
- **`viewing_requests`** — renter visit requests with date/time and status.
- **`reports`** — listing reports with reason and moderation status.
- `rooms` also has `is_featured`, `boost_expires_at`, `latitude`, `longitude`.

Two enums: `app_role` and `approval_status` (`pending | approved | rejected`).

Triggers:
- Auto-create a `profiles` row on `auth.users` insert.
- Auto-generate a unique referral code on profile insert.
- Notify the owner when their listing's status changes.

---

## Authentication & Authorization

- Supabase email/password auth, with the session persisted in `localStorage` (web) and `expo-secure-store` (mobile).
- The `useAuth` hook wraps sign-in / sign-up / sign-out, fetches the profile and resolved role, and gates routes.
- Sign-up accepts an optional referral code from `?ref=CODE` in the URL and records it on the profile.
- Sign-up does **not** auto-activate — the account is `pending` until an admin approves it.
- RLS enforces:
  - Renters can only read approved rooms.
  - Owners can read/write only their own rooms.
  - Admins bypass via `has_role(auth.uid(), 'admin')`.

---

## Telegram Integration

Edge function: `supabase/functions/post-room-to-telegram/index.ts`.

- Triggered from the Admin Dashboard the moment an admin approves a listing.
- Fetches the room, owner (name + phone), and up to 10 images.
- Builds an HTML caption with title, area/city, price in **Birr**, size, rooms, bathrooms, short description, owner name/phone, and facility hashtags.
- Posts to `@hibret_tech` via the Lovable Telegram connector gateway:
  - `sendPhoto` for a single image
  - `sendMediaGroup` + follow-up `sendMessage` when there are multiple images (media groups can't carry inline buttons)
  - `sendMessage` when there are no images
- Includes inline keyboard buttons:
  - **🔎 View Room Details** → `SITE_URL/rooms/:id`
  - **📞 Call Owner** → `tel:PHONE` (when phone is set)

Required secrets: `LOVABLE_API_KEY`, `TELEGRAM_API_KEY`, `TELEGRAM_CHANNEL_ID` (defaults to `@hibret_tech`), `SITE_URL`.

---

## Internationalization (i18n)

- Powered by `i18next` + `react-i18next` + `i18next-browser-languagedetector`.
- Detection order: `localStorage` (key: `lang`) → browser navigator.
- Languages: **en, am, om, ti, sid**.
- JSON translation files live in `src/i18n/locales/`.
- A `LanguageSwitcher` component is mounted in both the desktop header and the mobile bottom nav.

---

## Design System

- **Palette** — warm terracotta / coral primary (`#D9663D`), with cream, soft neutrals, and a small gold accent for badges. All colors live as semantic tokens in `src/index.css` and are consumed via Tailwind + shadcn variants — never hardcoded.
- **Typography** — display font for headings, humanist sans for body.
- **Layout** — mobile-first; a persistent bottom nav on small screens, standard top header on desktop.
- **Components** — shadcn/ui primitives (Button, Input, Dialog, Tabs, Toast, etc.) composed into feature components.

---

## Project Structure

```text
src/
├── assets/                       # Logo and static assets
├── components/
│   ├── admin/                    # AdminStats, UserManagement, RoomManagement, ReferralStats
│   ├── home/                     # HeroSection, FeaturedRooms, HowItWorks, CTASection
│   ├── layout/                   # Header, Footer, MobileNav
│   ├── notifications/            # NotificationBell
│   ├── owner/                    # RoomForm, OwnerRoomList
│   ├── rooms/                    # RoomCard, SearchBar
│   ├── ui/                       # shadcn primitives
│   ├── LanguageSwitcher.tsx
│   └── NavLink.tsx
├── data/mockData.ts              # (legacy) — live data is fetched from Supabase
├── hooks/
│   ├── useAuth.tsx               # Session + profile + role
│   ├── useNotifications.tsx      # Realtime notifications
│   ├── use-mobile.tsx
│   └── use-toast.ts
├── i18n/
│   ├── index.ts                  # i18next init + supported languages
│   └── locales/{en,am,om,ti,sid}.json
├── integrations/supabase/
│   ├── client.ts                 # auto-generated
│   └── types.ts                  # auto-generated DB types
├── lib/
│   ├── rooms.ts                  # Room fetching + default-image fallback
│   └── utils.ts
├── pages/
│   ├── Index.tsx                 # Home
│   ├── Rooms.tsx                 # Browse + filter
│   ├── RoomDetail.tsx            # Gallery, owner contact, share
│   ├── Favorites.tsx
│   ├── Auth.tsx                  # Sign in / sign up (with ?ref=)
│   ├── OwnerDashboard.tsx
│   ├── AdminDashboard.tsx
│   ├── Profile.tsx               # Referral code + rewards
│   ├── Notifications.tsx
│   ├── NotificationSettings.tsx
│   └── NotFound.tsx
├── App.tsx
├── main.tsx
└── index.css                     # Design tokens

supabase/
├── functions/
│   └── post-room-to-telegram/    # Edge function
└── migrations/                   # SQL migrations (schema, RLS, triggers, grants)
```

---

## Mobile App (Expo)

A separate React Native starter lives outside this repo (packaged as `yegnabet-mobile.zip`). It reuses the same Supabase project — same auth, same RLS, same tables, same edge functions.

Includes:
- Email/password sign-in and sign-up (with referral code)
- Approved rooms list + detail with image carousel and "Call Owner"
- Favorites (wishlist)
- Owner dashboard with photo upload via `expo-image-picker`
- Admin dashboard (user + room approvals)
- Real-time notifications
- Profile with referral link sharing
- All 5 languages

Run locally:

```sh
unzip yegnabet-mobile.zip
cd yegnabet-mobile
npm install
npx expo start
```

---

## Local Development

Requirements: Node.js 18+ and npm.

```sh
npm install
npm run dev
```

The Lovable Cloud (Supabase) URL and publishable key are auto-injected via `.env` — **do not edit `.env`, `src/integrations/supabase/client.ts`, or `src/integrations/supabase/types.ts` manually**; they are managed by the platform.

Useful scripts:

```sh
npm run dev        # Vite dev server
npm run build      # Production build
npm run preview    # Preview the production build
npm run lint       # ESLint
```

---

## Deployment

Publish directly from Lovable (Share → Publish). A custom domain can be attached from Project → Settings → Domains.

The Telegram edge function is deployed automatically with the project. To enable posting, the Lovable Telegram connector must be connected and the bot must be an **admin** of the target Telegram channel.

---

**Made with care for Ethiopian renters and room owners.**
