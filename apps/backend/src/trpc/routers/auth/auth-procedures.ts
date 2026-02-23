import { TRPCError } from '@trpc/server';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { router, publicProcedure, jwtProtected } from '../../init';
import { registerInput, loginInput, changePasswordInput, setupInput } from '@town-sandbox/api-types';
import {
  createUser,
  getUserByEmail,
  getUserById,
  getUserCount,
  updateUserPassword,
  validateInviteCode,
  useInviteCode,
  createInviteCode,
} from '../../../services/database';
import { signToken } from '../../../web/middleware/jwt';
import { checkRateLimit } from '../../../utils/rate-limiter';

const AUTH_RATE_LIMIT_WINDOW = 15 * 60 * 1000;
const AUTH_RATE_LIMIT_MAX = 5;

function checkAuthRateLimit(email: string): void {
  checkRateLimit(`auth:${email}`, 'login', AUTH_RATE_LIMIT_MAX, AUTH_RATE_LIMIT_WINDOW);
}

export const authProceduresRouter = router({
  needsSetup: publicProcedure.query(async () => {
    const count = await getUserCount();
    return { needsSetup: count === 0 };
  }),

  setup: publicProcedure
    .input(setupInput)
    .mutation(async ({ input }) => {
      const count = await getUserCount();
      if (count > 0) {
        throw new TRPCError({ code: 'FORBIDDEN', message: 'Setup already completed' });
      }

      const existingUser = await getUserByEmail(input.email);
      if (existingUser) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Email already registered' });
      }

      const passwordHash = await bcrypt.hash(input.password, 10);
      const userId = await createUser(input.email, passwordHash, 'admin');

      const inviteCode = `invite_${crypto.randomBytes(8).toString('hex')}`;
      await createInviteCode(inviteCode, 100, userId);

      const token = await signToken(userId, input.email);

      return {
        success: true as const,
        token,
        email: input.email,
        userType: 'admin' as const,
        inviteCode,
      };
    }),

  register: publicProcedure
    .input(registerInput)
    .mutation(async ({ input }) => {
      checkAuthRateLimit(input.email);

      const isValidCode = await validateInviteCode(input.inviteCode);
      if (!isValidCode) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Invalid or expired invite code' });
      }

      const existingUser = await getUserByEmail(input.email);
      if (existingUser) {
        throw new TRPCError({ code: 'BAD_REQUEST', message: 'Email already registered' });
      }

      const passwordHash = await bcrypt.hash(input.password, 10);
      const userId = await createUser(input.email, passwordHash);
      await useInviteCode(input.inviteCode);
      const token = await signToken(userId, input.email);

      return { success: true as const, message: 'Registration successful', userId, userType: 'user', token };
    }),

  login: publicProcedure
    .input(loginInput)
    .mutation(async ({ input }) => {
      checkAuthRateLimit(input.email);

      const user = await getUserByEmail(input.email);
      if (!user) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
      }

      const isValid = await bcrypt.compare(input.password, user.passwordHash);
      if (!isValid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid credentials' });
      }

      const token = await signToken(user.id, user.email);
      return {
        success: true as const,
        message: 'Login successful',
        userId: user.id,
        email: user.email,
        userType: user.userType || 'user',
        token,
      };
    }),

  changePassword: jwtProtected
    .input(changePasswordInput)
    .mutation(async ({ ctx, input }) => {
      const user = await getUserById(ctx.user.userId);
      if (!user) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'User not found' });
      }

      const isValid = await bcrypt.compare(input.oldPassword, user.passwordHash);
      if (!isValid) {
        throw new TRPCError({ code: 'UNAUTHORIZED', message: 'Invalid old password' });
      }

      const newHash = await bcrypt.hash(input.newPassword, 10);
      await updateUserPassword(ctx.user.userId, newHash);
      return { success: true as const, message: 'Password changed successfully' };
    }),
});
