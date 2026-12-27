const VALID_PROFILES = ['development', 'testing', 'production'];
const VALID_LOG_LEVELS = ['debug', 'info', 'warn', 'error'];

const PROFILE_DEFAULTS = {
  development: {
    PORT: 3000,
    LOG_LEVEL: 'debug',
    REQUEST_TIMEOUT: 5000,
    MAX_RETRIES: 3,
    ENABLE_REQUEST_LOGGING: true,
  },
  testing: {
    PORT: 3100,
    LOG_LEVEL: 'warn',
    REQUEST_TIMEOUT: 2000,
    MAX_RETRIES: 1,
    ENABLE_REQUEST_LOGGING: false,
  },
  production: {
    PORT: 8080,
    LOG_LEVEL: 'info',
    REQUEST_TIMEOUT: 8000,
    MAX_RETRIES: 5,
    ENABLE_REQUEST_LOGGING: true,
  },
};

function getProfileDefaults(profile = 'development') {
  const normalized = String(profile || 'development').trim().toLowerCase();
  return { ...(PROFILE_DEFAULTS[normalized] || PROFILE_DEFAULTS.development) };
}

module.exports = {
  VALID_PROFILES,
  VALID_LOG_LEVELS,
  PROFILE_DEFAULTS,
  getProfileDefaults,
};
