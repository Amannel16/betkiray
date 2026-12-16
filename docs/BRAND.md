# Betkiray brand standardization

The official palette lives in `packages/shared/src/brand.ts`. Tailwind publishes CSS variables from that file and uses RGB channels for opacity utilities. The Expo theme uses the same values. The web dark class keeps readable light blue foregrounds and the solid blue button uses white text in both modes. Expo retains its existing light-only configuration.

The supplied PNG is preserved in `apps/web/src/assets`. The public web copy is resized for navigation, social metadata and the favicon. Expo uses a square white-padded copy for the application icon, splash screen and in-app branding. The old SVG URL remains available as a recolored compatibility asset. Older source PNGs are retained without active UI references.

| Pairing | Contrast |
| --- | ---: |
| White on primary blue | 8.53:1 |
| White on hover blue | 10.39:1 |
| Dark text on orange | 6.19:1 |
| Dark text on hover orange | 5.08:1 |
| Secondary text on white | 4.76:1 |
| Dark-mode blue text on card | 9.15:1 |
| White on danger red | 4.83:1 |
| White on success green | 5.02:1 |

Orange uses dark text because white on official orange measures 2.63:1. Existing semantic warning, success and error colors, image overlays, maps and library-internal colors remain where applicable.

## Changed files

- `apps/mobile/App.tsx`
- `apps/mobile/app.json`
- `apps/mobile/src/components/Button.tsx`
- `apps/mobile/src/components/CompatibilityIndicator.tsx`
- `apps/mobile/src/components/Field.tsx`
- `apps/mobile/src/components/LanguageSwitcher.tsx`
- `apps/mobile/src/components/PropertyComparisonModal.tsx`
- `apps/mobile/src/components/PropertyMapOverlay.tsx`
- `apps/mobile/src/components/RentSharingCalculator.tsx`
- `apps/mobile/src/components/ReportModal.tsx`
- `apps/mobile/src/components/RoomCard.tsx`
- `apps/mobile/src/components/RoommateFilterModal.tsx`
- `apps/mobile/src/components/SafetyGuidanceBanner.tsx`
- `apps/mobile/src/components/ScheduleViewingModal.tsx`
- `apps/mobile/src/components/VerifiedBadge.tsx`
- `apps/mobile/src/navigation/AppTabs.tsx`
- `apps/mobile/src/screens/admin/AdminReportsScreen.tsx`
- `apps/mobile/src/screens/admin/AdminRoommatesScreen.tsx`
- `apps/mobile/src/screens/admin/AdminStatsScreen.tsx`
- `apps/mobile/src/screens/admin/AdminUsersScreen.tsx`
- `apps/mobile/src/screens/auth/SignInScreen.tsx`
- `apps/mobile/src/screens/auth/SignUpScreen.tsx`
- `apps/mobile/src/screens/main/ChatScreen.tsx`
- `apps/mobile/src/screens/main/FavoritesScreen.tsx`
- `apps/mobile/src/screens/main/MessagesScreen.tsx`
- `apps/mobile/src/screens/main/NotificationsScreen.tsx`
- `apps/mobile/src/screens/main/ProfileScreen.tsx`
- `apps/mobile/src/screens/main/RoomDetailScreen.tsx`
- `apps/mobile/src/screens/main/RoomsScreen.tsx`
- `apps/mobile/src/screens/main/ViewingRequestsScreen.tsx`
- `apps/mobile/src/screens/owner/OwnerRoomsScreen.tsx`
- `apps/mobile/src/screens/owner/RoomFormScreen.tsx`
- `apps/mobile/src/screens/roommates/CreateRoommateScreen.tsx`
- `apps/mobile/src/screens/roommates/MyRoommateDashboardScreen.tsx`
- `apps/mobile/src/screens/roommates/RoommateDetailScreen.tsx`
- `apps/mobile/src/screens/roommates/RoommatesScreen.tsx`
- `apps/mobile/src/theme/colors.ts`
- `apps/mobile/src/theme/designSystem.ts`
- `apps/web/index.html`
- `apps/web/public/brand.svg`
- `apps/web/seo/render.mjs`
- `apps/web/src/components/admin/AdminStats.tsx`
- `apps/web/src/components/admin/UserManagement.tsx`
- `apps/web/src/components/common/BrandLogo.tsx`
- `apps/web/src/components/home/CTASection.tsx`
- `apps/web/src/components/home/HeroSection.tsx`
- `apps/web/src/components/layout/Footer.tsx`
- `apps/web/src/components/layout/Header.tsx`
- `apps/web/src/components/layout/MobileNav.tsx`
- `apps/web/src/components/rooms/RoomCard.tsx`
- `apps/web/src/components/rooms/SearchBar.tsx`
- `apps/web/src/components/ui/button.tsx`
- `apps/web/src/components/ui/sidebar.tsx`
- `apps/web/src/components/ui/tabs.tsx`
- `apps/web/src/index.css`
- `apps/web/src/pages/AdminDashboard.tsx`
- `apps/web/src/pages/Profile.tsx`
- `apps/web/tailwind.config.ts`
- `packages/shared/src/index.ts`
- `apps/mobile/assets/BetKiray-Logo.png`
- `apps/web/public/BetKiray-Logo.png`
- `apps/web/src/assets/BetKiray-Logo.png`
- `packages/shared/src/brand.ts`
- `docs/BRAND.md`
