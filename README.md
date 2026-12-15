# WorkWorth

A mobile app built with **React Native (Expo)** that calculates **how many hours you need to work** to afford each item on your wishlist and automatically ranks your wishes by priority.

## Features
- Set your available balance (€) and net hourly rate (€/h)
- Add, edit, delete, and mark wishes as purchased
- Automatic calculation of required work hours and priority ranking
- Currency conversion (EUR, USD, GBP) and price/inflation trends via external APIs
- Local SQLite database with offline caching
- Visual charts comparing work hours and budget allocation

## Tech Stack
- React Native (Expo) & TypeScript
- SQLite (`expo-sqlite`)
- External APIs: Frankfurter API & Eurostat API
- Testing & Quality: Jest, React Native Testing Library, ESLint, Prettier, GitHub Actions

## Run Locally
```bash
npm install
npx expo start
