const LogLevel = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

const getTimestamp = () => {
  return new Date().toISOString();
};

const log = (level, message, metadata = {}) => {
  const logEntry = {
    timestamp: getTimestamp(),
    level,
    message,
    ...metadata
  };

  const color = {
    ERROR: '\x1b[31m',
    WARN: '\x1b[33m',
    INFO: '\x1b[36m',
    DEBUG: '\x1b[90m'
  }[level] || '';

  const reset = '\x1b[0m';

  console.log(`${color}[${logEntry.timestamp}] ${level}${reset}:`, message,
    Object.keys(metadata).length > 0 ? metadata : '');
};

const logger = {
  error: (message, metadata) => log(LogLevel.ERROR, message, metadata),
  warn: (message, metadata) => log(LogLevel.WARN, message, metadata),
  info: (message, metadata) => log(LogLevel.INFO, message, metadata),
  debug: (message, metadata) => log(LogLevel.DEBUG, message, metadata)
};

module.exports = logger;