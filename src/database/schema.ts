export const CREATE_USER_SETTINGS_TABLE = `
  CREATE TABLE IF NOT EXISTS user_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    available_balance REAL NOT NULL DEFAULT 0,
    hourly_rate REAL NOT NULL DEFAULT 10,
    updated_at TEXT NOT NULL
  );
`;

export const CREATE_CATEGORIES_TABLE = `
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    color_hex TEXT NOT NULL DEFAULT '#4F46E5'
  );
`;

export const CREATE_WISHES_TABLE = `
  CREATE TABLE IF NOT EXISTS wishes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    price_original REAL NOT NULL,
    currency TEXT NOT NULL DEFAULT 'EUR',
    price_eur REAL NOT NULL,
    urgency INTEGER NOT NULL DEFAULT 3 CHECK (urgency BETWEEN 1 AND 5),
    hours_required REAL NOT NULL DEFAULT 0,
    priority_score REAL NOT NULL DEFAULT 0,
    is_purchased INTEGER NOT NULL DEFAULT 0,
    category_id INTEGER,
    created_at TEXT NOT NULL,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
  );
`;

export const CREATE_API_CACHE_TABLE = `
  CREATE TABLE IF NOT EXISTS api_cache (
    cache_key TEXT PRIMARY KEY,
    source_api TEXT NOT NULL,
    payload_json TEXT NOT NULL,
    fetched_at TEXT NOT NULL,
    expires_at TEXT NOT NULL
  );
`;

export const DEFAULT_CATEGORIES_SEED = [
  { name: 'Tech', colorHex: '#2563EB' },
  { name: 'Lifestyle', colorHex: '#16A34A' },
  { name: 'Travel', colorHex: '#EA580C' },
  { name: 'Education', colorHex: '#9333EA' },
];

export const ALL_SCHEMA_STATEMENTS: string[] = [
  CREATE_USER_SETTINGS_TABLE,
  CREATE_CATEGORIES_TABLE,
  CREATE_WISHES_TABLE,
  CREATE_API_CACHE_TABLE,
];
