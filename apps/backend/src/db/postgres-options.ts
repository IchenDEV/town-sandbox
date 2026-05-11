export interface ResolvePostgresOptionsInput {
  databaseUrl?: string;
  max?: number;
  defaultMax?: number;
  idleTimeout?: number;
  defaultIdleTimeout?: number;
  connectTimeout?: number;
  defaultConnectTimeout?: number;
  prepare?: boolean;
  supabaseTransactionPooler?: boolean;
}

export function isSupabaseTransactionPoolerUrl(databaseUrl?: string): boolean {
  if (!databaseUrl) return false;

  try {
    const url = new URL(databaseUrl);
    const hostname = url.hostname.toLowerCase();
    const isSupabaseHost = hostname.includes('supabase.co') || hostname.includes('pooler.supabase.com');
    return isSupabaseHost && url.port === '6543';
  } catch {
    return false;
  }
}

export function shouldPrepareStatements(input: {
  databaseUrl?: string;
  prepare?: boolean;
  supabaseTransactionPooler?: boolean;
}): boolean {
  if (typeof input.prepare === 'boolean') return input.prepare;
  if (input.supabaseTransactionPooler) return false;
  return !isSupabaseTransactionPoolerUrl(input.databaseUrl);
}

export function resolvePostgresOptions(input: ResolvePostgresOptionsInput) {
  return {
    max: input.max ?? input.defaultMax ?? 10,
    idle_timeout: input.idleTimeout ?? input.defaultIdleTimeout ?? 20,
    connect_timeout: input.connectTimeout ?? input.defaultConnectTimeout ?? 10,
    prepare: shouldPrepareStatements(input),
  };
}
