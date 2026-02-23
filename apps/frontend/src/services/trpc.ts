import { createTRPCClient, httpBatchLink } from '@trpc/client';
import type { AppRouter } from '@town-sandbox/backend/trpc';
import { getCookie } from '../utils/cookie';

export const trpc = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({
      url: '/trpc',
      headers() {
        const token = getCookie('token');
        if (token) {
          return { Authorization: `Bearer ${token}` };
        }
        return {};
      },
    }),
  ],
});
