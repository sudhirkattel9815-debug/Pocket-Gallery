# Pocket Gallery

Pocket Gallery is a mobile application built with **React Native**, **Expo**, and **TypeScript** for exploring open-access artworks from the **Cleveland Museum of Art** API (`CC0`), viewing artwork details, saving favourites locally with **Drizzle ORM** and **SQLite**, and adapting the interface for accessibility and low-bandwidth use.

## Key Features

- **Search & Pagination:** Search artworks by keyword, browse results with title, artist, and picture, and load additional results with error recovery.
- **Artwork Detail View:** Open a selected work to view full available metadata and picture details without showing missing fields.
- **Saved Works (SQLite + Drizzle):** Save and remove artworks locally so saved records and settings persist across app restarts.
- **Accessibility & Persona Support:**
  - **High Contrast** mode for stronger visual contrast.
  - **Large Font** scaling for easier reading.
  - **Data Saver** mode that defers automatic list image loading until tapped.
  - **Last Search Continuity** restored when reopening the app.

## Project Structure

- `app/` — Expo Router / entry layout and screen routing.
- `screens/` — Screen-level views (`SearchScreen.tsx`) without direct `fetch` or SQL queries.
- `components/` — Reusable UI components (`DetailModal.tsx`, `SettingsModal.tsx`).
- `hooks/` — State and side-effect hooks (`useArtworkSearch.ts`, `useAppPrefs.ts`).
- `api/` — Cleveland Museum of Art API client and data mapping (`museum.ts`).
- `db/` — SQLite connection and Drizzle ORM schema/queries (`client.ts`).
- `docs/decisions/` — Architecture and UI/UX decision records (`ADR-001.md` to `ADR-016.md`).
- `docs/TESTING_TEMPLATE.md` — Test cases, break-it test notes, and evidence.

## How to Run the App

1. Install dependencies:

   ```bash
   npm install