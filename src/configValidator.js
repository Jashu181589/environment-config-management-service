const {
  VALID_PROFILES,
  VALID_LOG_LEVELS,
  getProfileDefaults,
} = require('./configDefaults');

class ConfigValidationError extends Error {
  constructor(errors) {
    super(`Invalid configuration: ${errors.join('; ')}`);
    this.name = 'ConfigValidationError';
    this.errors = errors;
  }
}

function parseNumericConfig(rawValue, fieldName, { min = 0, max = Number.MAX_SAFE_INTEGER, integer = true } = {}) {
  if (rawValue === undefined || rawValue === null || String(rawValue).trim() === '') {
    return { valid: false, value: null, error: `${fieldName} is required` };
  }

  const num = Number(String(rawValue).trim());
  if (!Number.isFinite(num)) {
    return { valid: false, value: null, error: `${fieldName} must be a valid number` };
  }
  if (integer && !Number.isInteger(num)) {
    return { valid: false, value: null, error: `${fieldName} must be an integer` };
  }
  if (num < min || num > max) {
    return { valid: false, value: null, error: `${fieldName} must be between ${min} and ${max}` };
  }

  return { valid: true, value: num, error: null };
}

function parseBooleanConfig(rawValue, fieldName) {
  if (typeof rawValue === 'boolean') {
    return { valid: true, value: rawValue, error: null };
  }
  const normalized = String(rawValue).trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') {
    return { valid: true, value: true, error: null };
  }
  if (normalized === 'false' || normalized === '0' || normalized === 'no') {
    return { valid: true, value: false, error: null };
  }
  return { valid: false, value: null, error: `${fieldName} must be a boolean (true/false)` };
}

function validateConfig(rawEnv = process.env) {
  const errors = [];

  const appName = rawEnv.APP_NAME !== undefined ? String(rawEnv.APP_NAME).trim() : '';
  if (!appName) {
    errors.push('APP_NAME is required and must be non-empty');
  }

  const nodeEnvRaw = rawEnv.NODE_ENV !== undefined ? String(rawEnv.NODE_ENV).trim().toLowerCase() : 'development';
  if (!VALID_PROFILES.includes(nodeEnvRaw)) {
    errors.push(`NODE_ENV "${nodeEnvRaw}" must be one of: ${VALID_PROFILES.join(', ')}`);
  }

  const defaults = getProfileDefaults(nodeEnvRaw);

  const portResult = parseNumericConfig(
    rawEnv.PORT !== undefined && rawEnv.PORT !== '' ? rawEnv.PORT : defaults.PORT,
    'PORT',
    { min: 1, max: 65535, integer: true }
  );
  if (!portResult.valid) errors.push(portResult.error);

  const logLevelRaw =
    rawEnv.LOG_LEVEL !== undefined && String(rawEnv.LOG_LEVEL).trim() !== ''
      ? String(rawEnv.LOG_LEVEL).trim().toLowerCase()
      : defaults.LOG_LEVEL;
  if (!VALID_LOG_LEVELS.includes(logLevelRaw)) {
    errors.push(`LOG_LEVEL "${logLevelRaw}" must be one of: ${VALID_LOG_LEVELS.join(', ')}`);
  }

  const timeoutResult = parseNumericConfig(
    rawEnv.REQUEST_TIMEOUT !== undefined && rawEnv.REQUEST_TIMEOUT !== ''
      ? rawEnv.REQUEST_TIMEOUT
      : defaults.REQUEST_TIMEOUT,
    'REQUEST_TIMEOUT',
    { min: 100, max: 300000, integer: true }
  );
  if (!timeoutResult.valid) errors.push(timeoutResult.error);

  const retriesResult = parseNumericConfig(
    rawEnv.MAX_RETRIES !== undefined && rawEnv.MAX_RETRIES !== ''
      ? rawEnv.MAX_RETRIES
      : defaults.MAX_RETRIES,
    'MAX_RETRIES',
    { min: 0, max: 20, integer: true }
  );
  if (!retriesResult.valid) errors.push(retriesResult.error);

  const loggingResult = parseBooleanConfig(
    rawEnv.ENABLE_REQUEST_LOGGING !== undefined && rawEnv.ENABLE_REQUEST_LOGGING !== ''
      ? rawEnv.ENABLE_REQUEST_LOGGING
      : defaults.ENABLE_REQUEST_LOGGING,
    'ENABLE_REQUEST_LOGGING'
  );
  if (!loggingResult.valid) errors.push(loggingResult.error);

  if (errors.length > 0) {
    return { valid: false, errors, config: null };
  }

  return {
    valid: true,
    errors: [],
    config: {
      APP_NAME: appName,
      NODE_ENV: nodeEnvRaw,
      PORT: portResult.value,
      LOG_LEVEL: logLevelRaw,
      REQUEST_TIMEOUT: timeoutResult.value,
      MAX_RETRIES: retriesResult.value,
      ENABLE_REQUEST_LOGGING: loggingResult.value,
    },
  };
}

function assertValidConfig(rawEnv = process.env) {
  const result = validateConfig(rawEnv);
  if (!result.valid) {
    throw new ConfigValidationError(result.errors);
  }
  return result.config;
}

module.exports = {
  ConfigValidationError,
  parseNumericConfig,
  parseBooleanConfig,
  validateConfig,
  assertValidConfig,
};
