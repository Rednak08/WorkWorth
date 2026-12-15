# WorkWorth Architecture

## Overview
WorkWorth is a mobile application built with **React Native (Expo)** and **TypeScript**. It uses local SQLite storage (`expo-sqlite`) so the app works offline and caches external API responses.

## Folder Structure
```text
workworth/
├── .github/workflows/ci.yml   # Automated lint, formatting, and test checks
├── src/
│   ├── components/            # Reusable UI elements (cards, chart wrapper)
│   ├── database/              # SQLite schema, initialization, and queries
│   ├── screens/               # Main app screens (Home, AddEditWish, Analytics, Settings)
│   ├── services/              # External API clients & SQLite cache logic
│   └── utils/                # Work-hours calculation & priority sorting functions
├── __tests__/                 # Jest unit tests and component tests
├── ARCHITECTURE.md
├── README.md
└── package.json
