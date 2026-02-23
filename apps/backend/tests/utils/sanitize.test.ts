import { describe, test, expect } from 'bun:test';
import { sanitizeContent } from '../../src/utils/sanitize';

describe('sanitizeContent', () => {
  test('escapes ampersand', () => {
    expect(sanitizeContent('a & b')).toBe('a &amp; b');
  });

  test('escapes less than', () => {
    expect(sanitizeContent('<div>')).toBe('&lt;div&gt;');
  });

  test('escapes greater than', () => {
    expect(sanitizeContent('a > b')).toBe('a &gt; b');
  });

  test('escapes double quotes', () => {
    expect(sanitizeContent('"hello"')).toBe('&quot;hello&quot;');
  });

  test('escapes single quotes', () => {
    expect(sanitizeContent("it's")).toBe("it&#x27;s");
  });

  test('escapes backticks', () => {
    expect(sanitizeContent('`code`')).toBe('&#96;code&#96;');
  });

  test('handles empty string', () => {
    expect(sanitizeContent('')).toBe('');
  });

  test('handles string without special chars', () => {
    expect(sanitizeContent('hello world')).toBe('hello world');
  });

  test('escapes multiple entities in one string', () => {
    const input = '<script>"alert(\'xss\')"</script>';
    const result = sanitizeContent(input);
    expect(result).toContain('&lt;');
    expect(result).toContain('&gt;');
    expect(result).toContain('&quot;');
    expect(result).toContain('&#x27;');
    expect(result).not.toContain('<');
    expect(result).not.toContain('>');
  });
});
