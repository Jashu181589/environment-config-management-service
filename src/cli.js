#!/usr/bin/env node
const { loadEnvConfig } = require('./configLoader');
const { assertValidConfig } = require('./configValidator');
const { buildConfigSummary, formatConfigSummary } = require('./configReporter');

function parseArgs(argv) {
  const options = { envPath: null, override: false, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if ((arg === '--env' || arg === '-e') && argv[i + 1]) {
      options.envPath = argv[i + 1];
      i += 1;
    } else if (arg === '--override') {
      options.override = true;
    } else if (arg === '--json') {
      options.json = true;
    }
  }
  return options;
}

function runCli(argv = process.argv.slice(2)) {
  const options = parseArgs(argv);
  try {
    const loaded = loadEnvConfig({
      envPath: options.envPath,
      override: options.override,
    });
    const config = assertValidConfig(process.env);
    const summary = buildConfigSummary(config, { source: loaded.source });

    if (options.json) {
      console.log(JSON.stringify(summary, null, 2));
    } else {
      console.log(formatConfigSummary(summary));
    }
    return 0;
  } catch (error) {
    console.error(`Error: ${error.message}`);
    return 1;
  }
}

if (require.main === module) {
  process.exitCode = runCli();
}

module.exports = {
  runCli,
};
