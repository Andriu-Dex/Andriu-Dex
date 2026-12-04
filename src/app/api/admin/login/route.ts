import {createHash, randomBytes} from 'node:crypto';
import {NextResponse} from 'next/server';
import {authConfig, cookieOptions, flowCookie, owner, seal} from '@/lib/admin/session';

export function GET() {
  const config = authConfig();
  if (!config) return new Response(null, {status:404});
  const state = randomBytes(32).toString('base64url');
  const verifier = randomBytes(32).toString('base64url');
  const url = new URL('https://github.com/login/oauth/authorize');
  url.search = new URLSearchParams({
    client_id:config.clientId, redirect_uri:config.callback, state, login:owner, allow_signup:'false',
    code_challenge:createHash('sha256').update(verifier).digest('base64url'), code_challenge_method:'S256',
  }).toString();
  const response = NextResponse.redirect(url);
  response.cookies.set(flowCookie, seal({state, verifier, expires:Date.now()+600_000}, config.key, flowCookie), {...cookieOptions,maxAge:600});
  response.headers.set('Cache-Control','no-store');
  return response;
}
