const { after, afterEach, beforeEach, describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { loadEnvConfig, ConfigLoadError } = require('../src/configLoader');

const MANAGED_KEYS = [
  'APP_NAME',
  'NODE_ENV',
  'PORT',
  'LOG_LEVEL',
  'REQUEST_TIMEOUT',
  'MAX_RETRIES',
  'ENABLE_REQUEST_LOGGING',
];

describe('configLoader (dotenv)', () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dotenv-loader-test-'));
  const savedEnv = {};

  beforeEach(() => {
    for (const key of MANAGED_KEYS) {
      savedEnv[key] = process.env[key];
      delete process.env[key];
    }
  });

  afterEach(() => {
    for (const key of MANAGED_KEYS) {
      if (savedEnv[key] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = savedEnv[key];
      }
    }
  });

  after(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it('loads a valid custom environment file path', () => {
    const result = loadEnvConfig({ envPath: 'fixtures/development.env' });
    assert.equal(result.parsed.APP_NAME, 'config-service-dev');
    assert.equal(process.env.APP_NAME, 'config-service-dev');
    assert.equal(process.env.PORT, '3000');
  });

  it('loads multiple configuration profiles from fixture files', () => {
    loadEnvConfig({ envPath: 'fixtures/testing.env', override: true });
    assert.equal(process.env.NODE_ENV, 'testing');
    assert.equal(process.env.PORT, '3100');

    loadEnvConfig({ envPath: 'fixtures/production.env.example', override: true });
    assert.equal(process.env.NODE_ENV, 'production');
    assert.equal(process.env.PORT, '8080');
  });

  it('preserves existing process.env variables when override is false', () => {
    process.env.APP_NAME = 'pre-existing-app';
    process.env.PORT = '9090';

    loadEnvConfig({ envPath: 'fixtures/development.env', override: false });
    assert.equal(process.env.APP_NAME, 'pre-existing-app');
    assert.equal(process.env.PORT, '9090');
  });

  it('overwrites existing process.env variables when override is true', () => {
    process.env.APP_NAME = 'pre-existing-app';
    loadEnvConfig({ envPath: 'fixtures/development.env', override: true });
    assert.equal(process.env.APP_NAME, 'config-service-dev');
  });

  it('handles empty environment files gracefully', () => {
    const emptyEnv = path.join(tempDir, 'empty.env');
    fs.writeFileSync(emptyEnv, '', 'utf8');

    const result = loadEnvConfig({ envPath: emptyEnv });
    assert.deepEqual(result.parsed, {});
  });

  it('throws ConfigLoadError when a specified envPath does not exist', () => {
    assert.throws(
      () => loadEnvConfig({ envPath: path.join(tempDir, 'missing.env') }),
      (err) => err instanceof ConfigLoadError && err.code === 'ENV_FILE_NOT_FOUND'
    );
  });
});
