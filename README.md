# Fashion Shop

A small, polished Expo app: a luxury product feed with a swipe-to-save wishlist.
Data comes from the public [DummyJSON](https://dummyjson.com) API.

**App tour** (Android emulator): feed, swipe to save, detail, stylist, zoom.

https://github.com/user-attachments/assets/8976b1d0-8a91-49f5-b25d-8ef68e351268

**Checkout** with a Stripe test card.

https://github.com/user-attachments/assets/962f59b7-a381-4940-bf6c-619c76ebb848

**Status:** all features are built and tested on the Android emulator and the
iOS simulator. Success, 3D Secure and declined payments ran through a Stripe
sandbox, and the stylist streamed real suggestions from Claude. Not yet run on
a real device.

## Run it

```bash
npm install
npx expo run:ios       # or: npx expo run:android
```

Expo Go does not work: MMKV (Nitro) and the local Kotlin module need a
development build. `eas.json` has `development`, `preview` and `production`
profiles, for example `eas build --profile development`.

`npm run check` runs types, lint, formatting, circular dependencies and tests.

## Stack

Expo SDK 58, React Native 0.88 (new architecture), TypeScript strict, Expo
Router, styled-components, Zustand + MMKV, TanStack Query v5, FlashList v2,
Gesture Handler 3 and Reanimated 4. Reanimated 4 runs on the new architecture
only; its worklet API is the one of v3.

## Structure

```
src/
  app/            routes only, each file re-exports a screen
  api/            Api class, query client, query hooks
  containers/     screens by flow: feed, product, checkout, stylist, ...
  design-system/  Button, Chip, Badge, ProductCard, Skeleton, Text, ...
  hooks/          useHaptics
  state/          Zustand store and its selector hooks
  theme/          tokens, light and dark
modules/rich-haptics/   local Expo module (Kotlin, Swift)
server/                 Express: payments and the stylist
plugins/                config plugin for Android back
```

## Where state lives

| State                  | Lives in             | Why                                     |
| ---------------------- | -------------------- | --------------------------------------- |
| Selected filter        | React state          | One screen owns it                      |
| Drag, scroll, zoom     | Shared values        | Changes every frame, on the UI thread   |
| Products               | TanStack Query cache | The server owns it; we keep a copy      |
| Query cache on disk    | MMKV                 | The feed opens at once, also offline    |
| Wishlist               | Zustand + MMKV       | Ours, shared by screens, must survive   |
| Tokens, if there were any | SecureStore       | MMKV is not encrypted by default        |

The wishlist stores ids only. Titles and prices come from the query cache, so a
saved product cannot show an old price.

## Performance

- **One selector per item.** A card reads `useIsWishlisted(id)`, a boolean.
  Saving another product does not re-render it.
- **Memoized rows with primitive props.** A refetch creates new product objects
  with equal content; comparing strings lets `memo` skip them.
- **FlashList v2** with a stable `keyExtractor`, module-level `renderItem`, and
  `recyclingKey` on images so a reused cell never flashes its last photo.
- **Gestures on the UI thread.** The swipe uses shared values. JS is called for
  the threshold haptic and the final toggle only.
- **Transforms, not layout.** The header collapses with `translateY` and
  `scale`.
- **Prefetch on press-in**, and the detail screen starts from the list's copy.
- **React Compiler** is on. It memoizes values and JSX inside components. It
  does not fix a selector that returns too much, a list that is not
  virtualized, or a row that receives a new object on every fetch.

### Measured

Android emulator (arm64 image on a Mac, 60 Hz), development build, so a
release build will be faster. The feed was wrapped in React's `<Profiler>`
for the run, and the touches were scripted with `adb` so every run is the
same. Frame times come from `dumpsys gfxinfo`. Three runs each:

| What | React commits | UI frames |
| --- | --- | --- |
| Feed scroll: 8 flings down, 8 up | ~110 per run; median 1.0 ms, 95th percentile 6 ms, slowest 6.8 ms. None over the 16 ms frame budget | ~550 per run, 1.1% janky, 99th percentile 18-19 ms |
| Swipe a card to the wishlist | 3 per swipe; the first after launch 18.8 ms, the rest under 7 ms | 0-3.5% janky |

Not yet measured on a real phone.

## Android checklist

- [x] Edge-to-edge, with safe-area insets on each screen
- [x] Back checked on Android 14 and 16 emulators
- [x] `android_ripple` on every pressable; scale and opacity on iOS
- [x] Elevation token: `elevation` on Android, `shadow*` on iOS
- [x] Status bar follows the theme
- [x] Blur from Android 12; a solid tint below, where it would be slow
- [x] System haptics behind `useHaptics()`
- [ ] Real device pass

**Predictive back.** With the manifest flag on, Android stops calling
`onBackPressed()`, and React Native 0.88 registers its replacement on API 36 and
up only. On Android 14 back closed the app instead of popping the screen.
`plugins/withPredictiveBack.js` turns the flag on from API 36.

## Checkout

`/server` creates the PaymentIntent. The app sends a product id; the server
checks it, reads the price from the product source and works out the cents. An
amount sent by the app is ignored. The app holds no secret: it gets the client
secret and the publishable key back.

`useCheckout()` covers loading, success, cancelled and failed. 3D Secure happens
inside the Payment Sheet, and `+native-intent.tsx` gives Stripe the link that
returns from the bank.

```bash
cd server && npm install
cp .env.example .env     # Stripe test keys; live keys are refused
npm run dev
```

Then copy `.env.example` to `.env` in the root. On an Android emulator run
`adb reverse tcp:4242 tcp:4242`; on a real device set `EXPO_PUBLIC_SERVER_URL`
to your computer's LAN address.

| Test card             | Result                     |
| --------------------- | -------------------------- |
| `4242 4242 4242 4242` | Success                    |
| `4000 0000 0000 3220` | Asks for 3D Secure         |
| `4000 0000 0000 0002` | Declined                   |

Any future date and any CVC work. All three were run against a Stripe sandbox.

**Apple Pay** needs an Apple Developer account, a Merchant ID matching
`merchantIdentifier` in `app.json`, a payment certificate made from Stripe's
signing request, the Apple Pay entitlement (the config plugin adds it) and a
device with a card in Wallet. **Google Pay** runs in its test environment and
needs a device with a Google account.

In production a webhook on `payment_intent.succeeded` would fulfil the order;
the app's result only decides what to show.

## AI stylist

`POST /stylist` takes a product id, reads the product itself and streams a short
suggestion from the Claude API. The prompt is fixed on the server, so the app
cannot send its own. With `ANTHROPIC_API_KEY` in `server/.env` the suggestion
comes from Claude, streamed word by word as it is written. Without a key the
server streams a sample text at the same pace, so the feature works with no
keys at all.

The app types the text out at an even pace and shows it whole when motion is
reduced. Closing the sheet aborts the request and the model call with it. A real
deployment would also need sign-in and rate limits on this route.

## Storybook

```bash
npm run start:storybook -- --clear
```

Opens on-device Storybook instead of the app, in the same development build.
Each story shows in light and dark. The flag swaps the entry point in
`metro.config.js`, so a normal bundle has no Storybook code. It uses the lite
UI; `react-native-svg`, which only the full UI needs, is kept out of the native
build. Run `npm run storybook:generate` after changing the story globs.

## Why a native module

`expo-haptics` offers system effects, not `VibrationEffect` compositions. The
module plays one: a soft click with a lighter echo when a product is saved. It
answers `false` when the motor has no primitives (or below API 30), and
`useHaptics()` falls back to `performAndroidHapticsAsync`. iOS keeps
`expo-haptics`.

The Expo Modules API is built on JSI, as TurboModules are: `Function` becomes a
synchronous host function, with no bridge and no JSON. The difference is how the
interface is declared: a Kotlin or Swift DSL instead of a Codegen spec.

To test on a device, turn on touch feedback, save a product, then run
`adb shell dumpsys vibrator_manager`. Emulators do not vibrate, but the log
still shows the composition.

## Decisions

- **Allowlisted products.** The public API includes real brands. Only reviewed
  ids are shown, so a product added upstream stays out.
- **Gesture Handler 3 hooks.** `Gesture.Pan()` is deprecated; this uses
  `usePanGesture`.
- **Different from my earlier apps:** strict types, `ThemeProvider` instead of
  an imported theme (needed for dark mode), Zustand instead of Redux and sagas,
  `fetch` instead of axios (no auth here), small barrels instead of one for all
  components (which invites cycles), and font scaling on.
- **dependency-cruiser, not madge:** madge 8 does not accept TypeScript 6.
- **`expo-dev-launcher` override:** 58.0.20 and later need the iOS 27.1 SDK.
  Remove it with Xcode 27.1.

## Next

Shared element transitions, a wallet membership card, checkout analytics and saved cards.

## How this was built

With Claude Code as a coding assistant. The scope, decisions and testing were
mine, and every change was reviewed and run before it was committed.
