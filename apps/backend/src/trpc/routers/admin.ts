import crypto from 'crypto';
import { router, adminProtected } from '../init';
import { createInviteCodeInput, deleteInviteCodeInput } from '@town-sandbox/api-types';
import { createInviteCode, getInviteCodes, deleteInviteCode } from '../../services/database';

export const adminRouter = router({
  createInviteCode: adminProtected
    .input(createInviteCodeInput)
    .mutation(async ({ input }) => {
      const inviteCode = input.code || crypto.randomBytes(6).toString('hex');
      const uses = input.maxUses || 5;
      const expires = input.expiresAt ? new Date(input.expiresAt) : undefined;

      await createInviteCode(inviteCode, uses, undefined, expires);
      return { success: true as const, code: inviteCode, maxUses: uses, expiresAt: expires || null };
    }),

  getInviteCodes: adminProtected.query(async () => {
    const codes = await getInviteCodes();
    return { success: true as const, codes };
  }),

  deleteInviteCode: adminProtected
    .input(deleteInviteCodeInput)
    .mutation(async ({ input }) => {
      await deleteInviteCode(input.code);
      return { success: true as const, message: 'Invite code deleted successfully' };
    }),
});
