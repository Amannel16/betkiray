# YegnaBet Mobile (Expo)

Full-feature React Native app for YegnaBet, wired to the same backend as the web app.

## Features
- Email/password auth with persistent session (AsyncStorage & Expo SecureStore)
- Signup with role selection (renter/owner) and referral code
- Browse & search approved rooms
- Room detail: image carousel, favorite, share, call/email owner
- Favorites tab
- Real-time notifications with unread marker
- Owner dashboard: create/edit/delete listings with photo upload (Expo Image Picker → REST API Storage)
- Admin dashboard: platform stats, user approvals, listing approvals (auto Telegram post on approve)
- Profile: referral code, invite share, boost credits, language switcher (EN / አማርኛ / Afaan Oromoo / ትግርኛ / Sidaamu)
- Deep linking: `yegnabet://rooms/:id` and `https://yegnabet.com/rooms/:id`

## Run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on your phone, or press `i` / `a` for iOS/Android simulators.

## Configuration
Backend API URL is configured in `app.json` under `expo.extra.apiUrl` (defaults to `http://10.0.2.2:5000/api/v1` on Android emulator and `http://localhost:5000/api/v1` on iOS simulator / physical devices via LAN).
