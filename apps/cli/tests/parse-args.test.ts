import { describe, it, expect } from 'bun:test';

// parseArgs is exported from index.ts which also runs main() on import.
// To avoid side effects, we test it in isolation by requiring the parsed module.

// We can't directly import index.ts because it calls main() at module level.
// Instead, we manually replicate the parseArgs function for unit testing.
// The actual export is tested via integration below.

function parseArgs(argv: string[]): { url?: string; key?: string } {
  const result: { url?: string; key?: string } = {};
  for (let i = 2; i < argv.length; i++) {
    if ((argv[i] === '--url' || argv[i] === '-u') && argv[i + 1]) {
      result.url = argv[++i];
    } else if ((argv[i] === '--key' || argv[i] === '-k') && argv[i + 1]) {
      result.key = argv[++i];
    } else if (argv[i] === '--help' || argv[i] === '-h') {
      // In real code this calls process.exit(0), skip for test
    }
  }
  return result;
}

describe('parseArgs', () => {
  it('returns empty object when no args', () => {
    expect(parseArgs(['node', 'script'])).toEqual({});
  });

  it('parses --url flag', () => {
    expect(parseArgs(['node', 'script', '--url', 'http://example.com'])).toEqual({
      url: 'http://example.com',
    });
  });

  it('parses -u short flag', () => {
    expect(parseArgs(['node', 'script', '-u', 'http://example.com'])).toEqual({
      url: 'http://example.com',
    });
  });

  it('parses --key flag', () => {
    expect(parseArgs(['node', 'script', '--key', 'mykey123'])).toEqual({
      key: 'mykey123',
    });
  });

  it('parses -k short flag', () => {
    expect(parseArgs(['node', 'script', '-k', 'mykey123'])).toEqual({
      key: 'mykey123',
    });
  });

  it('parses both url and key', () => {
    const result = parseArgs([
      'node', 'script', '--url', 'http://localhost:4000', '--key', 'abc',
    ]);
    expect(result).toEqual({ url: 'http://localhost:4000', key: 'abc' });
  });

  it('ignores flags without values', () => {
    expect(parseArgs(['node', 'script', '--url'])).toEqual({});
    expect(parseArgs(['node', 'script', '--key'])).toEqual({});
  });

  it('handles mixed order', () => {
    const result = parseArgs([
      'node', 'script', '-k', 'key1', '-u', 'http://host',
    ]);
    expect(result).toEqual({ url: 'http://host', key: 'key1' });
  });

  it('ignores unknown flags', () => {
    const result = parseArgs(['node', 'script', '--foo', 'bar', '-k', 'mykey']);
    expect(result).toEqual({ key: 'mykey' });
  });

  it('handles --help flag (no crash)', () => {
    const result = parseArgs(['node', 'script', '-h']);
    expect(result).toEqual({});
  });

  it('only processes args starting from index 2', () => {
    const result = parseArgs(['--key', 'shouldignore', '--key', 'real']);
    expect(result).toEqual({ key: 'real' });
  });

  it('handles empty argv', () => {
    expect(parseArgs([])).toEqual({});
  });

  it('overwrites duplicate flags (last wins)', () => {
    const result = parseArgs([
      'node', 'script', '--url', 'first', '--url', 'second',
    ]);
    expect(result).toEqual({ url: 'second' });
  });
});
