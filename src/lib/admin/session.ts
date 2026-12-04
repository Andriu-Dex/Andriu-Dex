import 'server-only';
import {createCipheriv, createDecipheriv, createHash, randomBytes} from 'node:crypto';
import {cookies, headers} from 'next/headers';

export const sessionCookie = '__Host-portfolio-session';
export const flowCookie = '__Host-portfolio-oauth';
export const ownerId = 166102411;
export const owner = 'Andriu-Dex';
export const cookieOptions = {httpOnly:true, secure:true, sameSite:'lax', path:'/'} as const;

export function authConfig() {
  const {ADMIN_ORIGIN, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET, ADMIN_SESSION_SECRET} = process.env;
  if (!ADMIN_ORIGIN || !GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET || !ADMIN_SESSION_SECRET || ADMIN_SESSION_SECRET.length < 32) return null;
  const origin = URL.parse(ADMIN_ORIGIN);
  if (!origin || origin.protocol !== 'https:' || origin.origin !== ADMIN_ORIGIN) return null;
  return {
    origin: origin.origin, clientId:GITHUB_CLIENT_ID, clientSecret:GITHUB_CLIENT_SECRET,
    key:createHash('sha256').update(ADMIN_SESSION_SECRET).digest(),
    callback:origin.origin+'/api/admin/callback',
  };
}

export function seal(value: object, key: Buffer, purpose: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(purpose));
  const data = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64url');
}

export function open<T>(value: string | undefined, key: Buffer, purpose: string): T | null {
  if (!value) return null;
  try {
    const bytes = Buffer.from(value, 'base64url');
    const decipher = createDecipheriv('aes-256-gcm', key, bytes.subarray(0, 12));
    decipher.setAAD(Buffer.from(purpose));
    decipher.setAuthTag(bytes.subarray(12, 28));
    return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString());
  } catch {
    return null;
  }
}

export async function localEditor() {
  const host = (await headers()).get('host');
  return process.env.NODE_ENV === 'development' && !!host && /^(?:127\.0\.0\.1|localhost)(?::\d+)?$/.test(host)
    && process.env.ADMIN_LOCAL === '1';
}

export async function editorSession() {
  if (await localEditor()) return {mode:'local'} as const;
  const config = authConfig();
  if (!config) return null;
  const value = (await cookies()).get(sessionCookie)?.value;
  const session = open<{id:number; token:string; expires:number}>(value, config.key, sessionCookie);
  if (session?.id !== ownerId || !session.token || session.expires <= Date.now()) return null;
  return {mode:'github', token:session.token} as const;
}

export async function sameOrigin(request: Request) {
  const expected = await localEditor() ? 'http://'+request.headers.get('host') : authConfig()?.origin;
  return Boolean(expected && request.headers.get('origin') === expected);
}
