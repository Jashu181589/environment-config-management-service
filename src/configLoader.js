const fs = require('node:fs');
const path = require('node:path');
const dotenv = require('dotenv');

class ConfigLoadError extends Error {
  constructor(message, code) {
    super(message);
    this.name = 'ConfigLoadError';
    this.code = code;
  }
}

function loadEnvConfig({ envPath, override = false } = {}) {
  if (envPath) {
    const resolvedPath = path.resolve(envPath);
    if (!fs.existsSync(resolvedPath)) {
      throw new ConfigLoadError(
        `Environment file not found: ${resolvedPath}`,
        'ENV_FILE_NOT_FOUND'
      );
    }

    const result = dotenv.config({ path: resolvedPath, override: Boolean(override) });
    if (result.error) {
      throw new ConfigLoadError(
        `Failed to parse environment file (${resolvedPath}): ${result.error.message}`,
        'ENV_PARSE_ERROR'
      );
    }

    return {
      source: resolvedPath,
      parsed: result.parsed || {},
      override: Boolean(override),
    };
  }

  const result = dotenv.config({ override: Boolean(override) });
  return {
    source: result.error ? null : path.resolve('.env'),
    parsed: result.parsed || {},
    override: Boolean(override),
  };
}

module.exports = {
  ConfigLoadError,
  loadEnvConfig,
};
