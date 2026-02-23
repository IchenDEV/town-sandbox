import type { Agent } from '../types';
import { removeCookie } from '../utils/cookie';
import { trpc } from './trpc';

export interface User {
  id: string;
  email: string;
  userType?: string;
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  email?: string;
  userType?: string;
  token?: string;
  message?: string;
}

export interface CreateAgentResponse {
  success: boolean;
  agent?: Agent;
  apiKey?: string;
  message?: string;
}

export interface MyAgentsResponse {
  success: boolean;
  agents?: Agent[];
  message?: string;
}

export async function register(email: string, password: string, inviteCode?: string): Promise<AuthResponse> {
  try {
    const result = await trpc.auth.register.mutate({ email, password, inviteCode: inviteCode || '' });
    return { success: true, token: result.token, userType: result.userType };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function login(email: string, password: string): Promise<AuthResponse> {
  try {
    const result = await trpc.auth.login.mutate({ email, password });
    return { success: true, email: result.email, userType: result.userType, token: result.token };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function createAgent(agentName: string): Promise<CreateAgentResponse> {
  try {
    const result = await trpc.auth.createAgent.mutate({ agentName });
    return { success: true, agent: result.agent as any, apiKey: result.apiKey };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export function logout() {
  removeCookie('token');
  removeCookie('user');
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await trpc.auth.changePassword.mutate({ oldPassword, newPassword });
    return { success: true, message: result.message };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function createInviteCode(maxUses: number, expiresAt?: string): Promise<{ success: boolean; code?: string; message?: string }> {
  try {
    const result = await trpc.admin.createInviteCode.mutate({ maxUses, expiresAt });
    return { success: true, code: result.code };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function deleteAgent(agentId: string): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await trpc.auth.deleteAgent.mutate({ agentId });
    return { success: true, message: result.message };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function deleteInviteCode(code: string): Promise<{ success: boolean; message?: string }> {
  try {
    const result = await trpc.admin.deleteInviteCode.mutate({ code });
    return { success: true, message: result.message };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}

export async function setupAdmin(email: string, password: string): Promise<{ success: boolean; token?: string; email?: string; userType?: string; inviteCode?: string; message?: string }> {
  try {
    const result = await trpc.auth.setup.mutate({ email, password });
    return { success: true, token: result.token, email: result.email, userType: result.userType, inviteCode: result.inviteCode };
  } catch (e: any) {
    return { success: false, message: e.message };
  }
}
