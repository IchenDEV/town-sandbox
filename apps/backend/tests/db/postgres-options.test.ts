import { describe, expect, test } from 'bun:test';
import {
  isSupabaseTransactionPoolerUrl,
  resolvePostgresOptions,
  shouldPrepareStatements,
} from '../../src/db/postgres-options';

describe('postgres connection options', () => {
  test('detects Supabase transaction pooler URLs', () => {
    expect(isSupabaseTransactionPoolerUrl('postgres://postgres:pass@db.abcdefghijklmnopqrst.supabase.co:6543/postgres')).toBe(true);
    expect(isSupabaseTransactionPoolerUrl('postgres://postgres:pass@aws-0-us-east-1.pooler.supabase.com:6543/postgres')).toBe(true);
    expect(isSupabaseTransactionPoolerUrl('postgres://postgres:pass@db.abcdefghijklmnopqrst.supabase.co:5432/postgres')).toBe(false);
  });

  test('disables prepared statements for Supabase transaction pooler', () => {
    expect(shouldPrepareStatements({ supabaseTransactionPooler: true })).toBe(false);
    expect(shouldPrepareStatements({
      databaseUrl: 'postgres://postgres:pass@db.abcdefghijklmnopqrst.supabase.co:6543/postgres',
    })).toBe(false);
  });

  test('uses small pool settings when provided', () => {
    expect(resolvePostgresOptions({
      defaultMax: 1,
      supabaseTransactionPooler: true,
    })).toEqual({
      max: 1,
      idle_timeout: 20,
      connect_timeout: 10,
      prepare: false,
    });
  });
});
