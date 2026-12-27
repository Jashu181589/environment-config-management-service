function buildConfigSummary(config, meta = {}) {
  return {
    source: meta.source || 'process.env',
    profile: config.NODE_ENV,
    settings: {
      APP_NAME: config.APP_NAME,
      NODE_ENV: config.NODE_ENV,
      PORT: config.PORT,
      LOG_LEVEL: config.LOG_LEVEL,
      REQUEST_TIMEOUT: config.REQUEST_TIMEOUT,
      MAX_RETRIES: config.MAX_RETRIES,
      ENABLE_REQUEST_LOGGING: config.ENABLE_REQUEST_LOGGING,
    },
  };
}

function formatConfigSummary(summary) {
  const { settings } = summary;
  return [
    '=== Environment Configuration Summary ===',
    `Source:                 ${summary.source}`,
    `Profile:                ${summary.profile}`,
    `APP_NAME:               ${settings.APP_NAME}`,
    `PORT:                   ${settings.PORT}`,
    `LOG_LEVEL:              ${settings.LOG_LEVEL}`,
    `REQUEST_TIMEOUT:        ${settings.REQUEST_TIMEOUT}ms`,
    `MAX_RETRIES:            ${settings.MAX_RETRIES}`,
    `ENABLE_REQUEST_LOGGING: ${settings.ENABLE_REQUEST_LOGGING}`,
  ].join('\n');
}

module.exports = {
  buildConfigSummary,
  formatConfigSummary,
};
