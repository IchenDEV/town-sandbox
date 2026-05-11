import { handle } from 'hono/vercel';
import { createWebApp } from '../apps/backend/src/web/app';

const handler = handle(createWebApp());

export const GET = handler;
export const POST = handler;
export const PUT = handler;
export const PATCH = handler;
export const DELETE = handler;
export const OPTIONS = handler;
