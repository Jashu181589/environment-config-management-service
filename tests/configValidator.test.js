const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  ConfigValidationError,
  validateConfig,
  assertValidConfig,
} = require('../src/configValidator');
const { buildConfigSummary, formatConfigSummary } = require('../src/configReporter');

describe('configValidator and configReporter', () => {
  it('validates required variables and converts numeric and boolean values', () => {
    const config = assertValidConfig({
      APP_NAME: 'orders-api',
      NODE_ENV: 'production',
      PORT: '8080',
      LOG_LEVEL: 'info',
      REQUEST_TIMEOUT: '4500',
      MAX_RETRIES: '4',
      ENABLE_REQUEST_LOGGING: 'true',
    });

    assert.equal(config.APP_NAME, 'orders-api');
    assert.equal(config.NODE_ENV, 'production');
    assert.equal(config.PORT, 8080);
    assert.equal(config.REQUEST_TIMEOUT, 4500);
    assert.equal(config.MAX_RETRIES, 4);
    assert.equal(config.ENABLE_REQUEST_LOGGING, true);
  });

  it('applies profile-specific default values when optional variables are omitted', () => {
    const testingConfig = assertValidConfig({
      APP_NAME: 'orders-api',
      NODE_ENV: 'testing',
    });

    assert.equal(testingConfig.PORT, 3100);
    assert.equal(testingConfig.LOG_LEVEL, 'warn');
    assert.equal(testingConfig.ENABLE_REQUEST_LOGGING, false);
  });

  it('rejects missing APP_NAME', () => {
    const result = validateConfig({ NODE_ENV: 'development' });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => /APP_NAME/i.test(e)));
  });

  it('rejects invalid PORT values', () => {
    const nonNumeric = validateConfig({ APP_NAME: 'app', PORT: 'abc' });
    assert.equal(nonNumeric.valid, false);
    assert.ok(nonNumeric.errors.some((e) => /PORT/i.test(e)));

    const outOfRange = validateConfig({ APP_NAME: 'app', PORT: '70000' });
    assert.equal(outOfRange.valid, false);
    assert.ok(outOfRange.errors.some((e) => /PORT/i.test(e)));
  });

  it('rejects invalid LOG_LEVEL values', () => {
    const result = validateConfig({ APP_NAME: 'app', LOG_LEVEL: 'verbose' });
    assert.equal(result.valid, false);
    assert.ok(result.errors.some((e) => /LOG_LEVEL/i.test(e)));
  });

  it('throws ConfigValidationError in assertValidConfig for invalid config', () => {
    assert.throws(
      () => assertValidConfig({ APP_NAME: '', PORT: '-1' }),
      ConfigValidationError
    );
  });

  it('builds and formats a structured configuration summary', () => {
    const config = assertValidConfig({ APP_NAME: 'billing-api', NODE_ENV: 'development' });
    const summary = buildConfigSummary(config, { source: 'fixtures/development.env' });
    const text = formatConfigSummary(summary);

    assert.match(text, /Environment Configuration Summary/);
    assert.match(text, /APP_NAME:\s+billing-api/);
    assert.match(text, /PORT:\s+3000/);
  });
});
