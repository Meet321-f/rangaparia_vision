type LogLevel = 'info' | 'warn' | 'error';

const baseLog = (level: LogLevel, message: string, meta?: Record<string, unknown>) => {
  const payload = {
    level,
    message,
    ...(meta ?? {})
  };

  if (level === 'error') {
    console.error(JSON.stringify(payload));
    return;
  }

  if (level === 'warn') {
    console.warn(JSON.stringify(payload));
    return;
  }

  console.info(JSON.stringify(payload));
};

export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => baseLog('info', message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => baseLog('warn', message, meta),
  error: (message: string, meta?: Record<string, unknown>) => baseLog('error', message, meta)
};
