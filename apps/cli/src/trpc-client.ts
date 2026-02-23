import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '@town-sandbox/backend/trpc';

export interface ConnectResult {
  success: boolean;
  agentId?: string;
  agentName?: string;
  error?: string;
}

export function createCliTrpc(baseUrl: string, apiKey: string) {
  return createTRPCClient<AppRouter>({
    links: [
      httpBatchLink({
        url: `${baseUrl}/trpc`,
        headers: () => ({ Authorization: `Bearer ${apiKey}` }),
      }),
    ],
  });
}

export type CliTrpc = ReturnType<typeof createCliTrpc>;

export async function connectAndAuth(
  baseUrl: string,
  apiKey: string,
): Promise<{ trpc: CliTrpc; agentId: string; agentName: string }> {
  const trpc = createCliTrpc(baseUrl, apiKey);

  const me = await trpc.agentActions.getMe.query();
  return { trpc, agentId: me.id, agentName: me.name };
}
