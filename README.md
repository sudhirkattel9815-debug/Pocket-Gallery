# Pocket Gallery
React Native + Expo starter app for exploring the Cleveland Museum of Art Open Access collection.

## Run locally
1. Install Node.js LTS.
2. Run `npm install`.
3. Run `npx expo install --fix` to align native package versions with the installed Expo SDK.
4. Run `npx expo start`, then open with a compatible Expo Go or development build.

## Features
- Search museum artworks and paginate results.
- View artwork image, title, creator, date, medium and description when available.
- Save and remove favourites in local SQLite using Drizzle ORM.
- Open saved artwork metadata offline.
- Larger text and high-contrast session settings.
- Loading, empty and recoverable error UI.

## Structure
- `App.tsx`: screens and app state
- `src/api`: Cleveland Museum API integration
- `src/components`: reusable artwork card
- `src/db`: SQLite and Drizzle persistence
- `src/types`: shared data types
- `design`: add original screen sketches here
- `docs`: testing evidence templates

## Important limitations to finish before submission
- Settings currently reset after app restart; persist them to SQLite/AsyncStorage.
- Offline saved metadata is available, but images are not explicitly downloaded for guaranteed offline viewing.
- Add an Undo action for accidental favourite removal if you choose that design decision.
- Add automated tests and conduct real device/emulator testing.
- Search currently runs on submit/button, not debounced input.
- The supplied assignment slides name Raili and Mikko but the report grading slide asks for three personas. Ask the teacher what the third persona should be.
- Do not claim test cases passed until you have run them and captured screenshots.
