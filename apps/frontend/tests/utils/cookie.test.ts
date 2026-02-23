import { describe, it, expect, beforeEach, vi } from 'vitest';

// Unmock cookie utils so we test the real implementation
vi.unmock('../../src/utils/cookie');

import { setCookie, getCookie, removeCookie, getAuth } from '../../src/utils/cookie';

describe('cookie utils', () => {
  beforeEach(() => {
    // Clear all cookies
    document.cookie.split(';').forEach(c => {
      document.cookie = c.trim().split('=')[0] + '=;expires=Thu, 01 Jan 1970 00:00:00 UTC;path=/';
    });
  });

  it('setCookie and getCookie roundtrip', () => {
    setCookie('test', 'value');
    expect(getCookie('test')).toBe('value');
  });

  it('getCookie returns null for missing cookie', () => {
    expect(getCookie('nonexistent')).toBeNull();
  });

  it('removeCookie removes cookie', () => {
    setCookie('test', 'value');
    removeCookie('test');
    expect(getCookie('test')).toBeNull();
  });

  it('getAuth returns token and user', () => {
    setCookie('token', 'mytoken');
    setCookie('user', JSON.stringify({ email: 'a@b.com', userType: 'admin' }));
    const auth = getAuth();
    expect(auth.token).toBe('mytoken');
    expect(auth.user?.email).toBe('a@b.com');
  });

  it('getAuth returns nulls when no cookies', () => {
    const auth = getAuth();
    expect(auth.token).toBeNull();
    expect(auth.user).toBeNull();
  });
});
