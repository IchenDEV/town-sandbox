import { describe, test, expect, beforeEach, afterEach, spyOn } from 'bun:test';
import { Logger } from '../../src/utils/logger';

describe('Logger', () => {
  let logSpy: ReturnType<typeof spyOn>;
  let warnSpy: ReturnType<typeof spyOn>;
  let errorSpy: ReturnType<typeof spyOn>;
  let debugSpy: ReturnType<typeof spyOn>;

  beforeEach(() => {
    logSpy = spyOn(console, 'log').mockImplementation(() => {});
    warnSpy = spyOn(console, 'warn').mockImplementation(() => {});
    errorSpy = spyOn(console, 'error').mockImplementation(() => {});
    debugSpy = spyOn(console, 'debug').mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    warnSpy.mockRestore();
    errorSpy.mockRestore();
    debugSpy.mockRestore();
  });

  test('info() calls console.log with formatted prefix', () => {
    const logger = new Logger('TestPrefix');
    logger.info('hello');
    expect(logSpy).toHaveBeenCalledTimes(1);
    const prefix = logSpy.mock.calls[0][0] as string;
    expect(prefix).toContain('[INFO]');
    expect(prefix).toContain('[TestPrefix]');
    expect(logSpy.mock.calls[0][1]).toBe('hello');
  });

  test('warn() calls console.warn with formatted prefix', () => {
    const logger = new Logger('WarnTest');
    logger.warn('warning msg');
    expect(warnSpy).toHaveBeenCalledTimes(1);
    const prefix = warnSpy.mock.calls[0][0] as string;
    expect(prefix).toContain('[WARN]');
    expect(prefix).toContain('[WarnTest]');
    expect(warnSpy.mock.calls[0][1]).toBe('warning msg');
  });

  test('error() calls console.error with formatted prefix', () => {
    const logger = new Logger('ErrTest');
    logger.error('error msg');
    expect(errorSpy).toHaveBeenCalledTimes(1);
    const prefix = errorSpy.mock.calls[0][0] as string;
    expect(prefix).toContain('[ERROR]');
    expect(prefix).toContain('[ErrTest]');
    expect(errorSpy.mock.calls[0][1]).toBe('error msg');
  });

  test('debug() calls console.debug with formatted prefix', () => {
    const logger = new Logger('DbgTest');
    logger.debug('debug msg');
    expect(debugSpy).toHaveBeenCalledTimes(1);
    const prefix = debugSpy.mock.calls[0][0] as string;
    expect(prefix).toContain('[DEBUG]');
    expect(prefix).toContain('[DbgTest]');
    expect(debugSpy.mock.calls[0][1]).toBe('debug msg');
  });

  test('prefix includes ISO timestamp', () => {
    const logger = new Logger('TimeTest');
    logger.info('test');
    const prefix = logSpy.mock.calls[0][0] as string;
    // ISO timestamp format: YYYY-MM-DDTHH:MM:SS
    expect(prefix).toMatch(/\[\d{4}-\d{2}-\d{2}T/);
  });

  test('passes extra arguments through', () => {
    const logger = new Logger('ArgsTest');
    logger.info('msg', { key: 'val' }, 123);
    expect(logSpy.mock.calls[0][2]).toEqual({ key: 'val' });
    expect(logSpy.mock.calls[0][3]).toBe(123);
  });
});
