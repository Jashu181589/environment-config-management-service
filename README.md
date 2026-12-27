# Environment Configuration Management Service

A lightweight Node.js (CommonJS) utility for loading, validating, and summarizing application configuration from `.env` files using **dotenv**.

## Features

- Loads `.env` files and custom environment file paths via `dotenv.config()`
- Respects existing `process.env` variables by default (`override: false`) or supports `--override`
- Supports `development`, `testing`, and `production` profile defaults
- Validates required fields (`APP_NAME`), numeric bounds (`PORT`, `REQUEST_TIMEOUT`, `MAX_RETRIES`), log levels, and booleans

## Usage

```bash
npm install
npm start -- --env fixtures/development.env
```

## Testing

```bash
npm test
```

Uses the built-in Node.js test runner (`node --test`).
