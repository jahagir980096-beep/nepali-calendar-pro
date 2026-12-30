# NEPALI CALENDAR PRO

A clean, responsive **Bikram Sambat (BS)** calendar and accurate **BS ↔ AD date converter** built with **React, TypeScript, and Vite**, featuring a **Red & White Liquid Glass** interface and a compact single-row **four-column bottom bar** integrated directly into the application page (not a separate floating desktop window).

## Key Features

- **Nepali BS Calendar (2000–2090 BS)** with dual BS/AD dates, Saturday & holiday highlights, and monthly festivals.
- **Accurate BS ↔ AD Date Converter** with instant conversion, clipboard copy, weekday display, and jump-to-calendar support.
- **EN / नेपाली Toggle** and **12H / 24H Clock Toggle**.
- **Compact Four-Column Bottom Liquid Glass Widget** (single horizontal row on both desktop and mobile):
  1. Nepali BS date & month
  2. Live digital clock with seconds
  3. English AD date
  4. Jahangir's profile photo (temporary placeholder — click to upload your original photo; saved locally in `localStorage`)
- **Windows EXE (Electron)** and **Android APK (Capacitor)** build configurations ready to go.

## Project Structure

```text
nepali-calendar-pro/
├── public/
│   └── jahangir-profile.jpg     # Temporary profile photo placeholder
├── electron/
│   └── main.cjs                 # Electron desktop window entry
├── src/
│   ├── components/
│   │   ├── BottomGlassWidget.tsx
│   │   ├── CalendarGrid.tsx
│   │   ├── DateConverter.tsx
│   │   └── FestivalPanel.tsx
│   ├── data/
│   │   ├── bsData.ts            # Verified 2000–2090 BS month-day table
│   │   └── festivals.ts         # Major Nepali festivals & holidays
│   ├── utils/
│   │   └── dateConverter.ts     # BS↔AD conversion engine & formatters
│   ├── App.tsx
│   ├── index.css                # Red & White Liquid Glass design system
│   └── main.tsx
├── capacitor.config.ts          # Android APK Capacitor config
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Development

```bash
npm install
npm run dev
```

## Production Web Build

```bash
npm run build
npm run preview
```

## Windows EXE Build (Electron)

```bash
npm run electron:build
```

Outputs NSIS installer and portable `.exe` to `release/`.

## Android APK Build (Capacitor)

```bash
npx cap add android
npm run android:sync
npm run android:open
```

Then build the signed/debug APK from Android Studio (**Build → Build Bundle(s) / APK(s) → Build APK(s)**), or run `./gradlew assembleDebug` inside `android/`.

## Replacing Your Profile Photo

- **In the app:** Click your photo in Column 4 of the bottom bar to select your original image.
- **As the bundled default:** Replace `public/jahangir-profile.jpg` with your own photo using the same filename.
