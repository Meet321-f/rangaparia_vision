import test, { afterEach } from 'node:test';
import assert from 'node:assert/strict';
import supertest from 'supertest';
import { createApp } from '../src/app.js';
import { loadEnv, type AppEnv } from '../src/config/env.js';
import { supabase, supabaseFactory } from '../src/lib/supabase.js';

// ---------- helpers ----------
const VALID_JWT = 'aaaa.bbbb.cccc';
const OTHER_JWT = 'dddd.eeee.ffff';

const testEnv = (overrides: Partial<AppEnv> = {}): AppEnv => ({
  ...loadEnv({ NODE_ENV: 'test' } as NodeJS.ProcessEnv),
  CORS_ORIGIN: 'http://localhost:5173',
  APP_URL: 'https://shop.example.com',
  SUPABASE_URL: 'https://example.supabase.co',
  SUPABASE_ANON_KEY: 'anon-key-1234567890',
  RATE_LIMIT_MAX: 1000,
  AUTH_RATE_LIMIT_MAX: 1000,
  ...overrides
});

const originals = {
  getUser: supabase.auth.getUser.bind(supabase.auth),
  anon: supabaseFactory.anon,
  forToken: supabaseFactory.forToken
};

afterEach(() => {
  (supabase.auth as any).getUser = originals.getUser;
  supabaseFactory.anon = originals.anon;
  supabaseFactory.forToken = originals.forToken;
});

const users: Record<string, { id: string; email: string }> = {
  [VALID_JWT]: { id: 'user-A', email: 'alice@example.com' },
  [OTHER_JWT]: { id: 'user-B', email: 'bob@example.com' }
};

const mockGetUser = () => {
  (supabase.auth as any).getUser = async (token: string) =>
    users[token]
      ? { data: { user: { ...users[token], app_metadata: { role: 'admin' } } }, error: null }
      : { data: { user: null }, error: { message: 'invalid JWT' } };
};

/** Minimal chainable query-builder mock that records calls. */
const mockQuery = (result: { data: unknown; error: unknown }, calls: any[]) => {
  const builder: any = {};
  for (const m of ['from', 'select', 'update', 'insert', 'delete', 'eq', 'order']) {
    builder[m] = (...args: unknown[]) => { calls.push([m, ...args]); return builder; };
  }
  builder.maybeSingle = async () => result;
  return builder;
};

// ---------- authentication ----------
test('missing bearer token -> 401', async () => {
  const res = await supertest(createApp(testEnv())).get('/api/auth/session');
  assert.equal(res.status, 401);
  assert.equal(res.body.code, 'auth_required');
});

test('malformed token is rejected without calling Supabase', async () => {
  let called = false;
  (supabase.auth as any).getUser = async () => { called = true; return { data: {}, error: null }; };
  const res = await supertest(createApp(testEnv())).get('/api/auth/session').set('Authorization', 'Bearer not-a-jwt');
  assert.equal(res.status, 401);
  assert.equal(res.body.code, 'invalid_token');
  assert.equal(called, false);
});

test('invalid / expired token (Supabase rejects) -> 401', async () => {
  mockGetUser();
  const res = await supertest(createApp(testEnv())).get('/api/auth/session').set('Authorization', 'Bearer xxxx.yyyy.zzzz');
  assert.equal(res.status, 401);
  assert.equal(res.body.code, 'invalid_token');
});

test('valid token -> identity comes from verified JWT and app_metadata role is NOT trusted', async () => {
  mockGetUser();
  const res = await supertest(createApp(testEnv())).get('/api/auth/session').set('Authorization', `Bearer ${VALID_JWT}`);
  assert.equal(res.status, 200);
  assert.equal(res.body.user.id, 'user-A');
  assert.equal(res.body.role, undefined);
});

// ---------- admin authorization ----------
test('requireAdmin calls check_is_admin with the caller token and rejects non-admins', async () => {
  const { requireAdmin } = await import('../src/middleware/requireAdmin.js');
  let tokenUsed = '';
  supabaseFactory.forToken = ((t: string) => {
    tokenUsed = t;
    return { rpc: async () => ({ data: { is_admin: false, role: 'customer' }, error: null }) };
  }) as any;

  const req: any = { id: 'r1', user: { id: 'u' }, accessToken: VALID_JWT };
  const res: any = { statusCode: 200, status(c: number) { this.statusCode = c; return this; }, json(b: any) { this.body = b; return this; } };
  let nextCalled = false;
  await requireAdmin(req, res, () => { nextCalled = true; });

  assert.equal(tokenUsed, VALID_JWT);
  assert.equal(res.statusCode, 403);
  assert.equal(nextCalled, false);
});

test('requireAdmin fails closed on RPC error and accepts verified admins', async () => {
  const { requireAdmin } = await import('../src/middleware/requireAdmin.js');
  const mk = () => ({ id: 'r', user: { id: 'u' }, accessToken: VALID_JWT } as any);
  const mkRes = () => ({ statusCode: 200, status(c: number) { this.statusCode = c; return this; }, json() { return this; } } as any);

  supabaseFactory.forToken = (() => ({ rpc: async () => ({ data: null, error: { message: 'boom' } }) })) as any;
  const r1 = mkRes(); await requireAdmin(mk(), r1, () => assert.fail('next must not run'));
  assert.equal(r1.statusCode, 403);

  supabaseFactory.forToken = (() => ({ rpc: async () => ({ data: { is_admin: true, role: 'hacker' }, error: null }) })) as any;
  const r2 = mkRes(); await requireAdmin(mk(), r2, () => assert.fail('unknown role must be rejected'));
  assert.equal(r2.statusCode, 403);

  supabaseFactory.forToken = (() => ({ rpc: async () => ({ data: { is_admin: true, role: 'admin' }, error: null }) })) as any;
  const req = mk(); let ok = false;
  await requireAdmin(req, mkRes(), () => { ok = true; });
  assert.equal(ok, true);
  assert.equal(req.isAdmin, true);
});

// ---------- session isolation (regression for shared-client bug) ----------
test('login uses a fresh Supabase client per request', async () => {
  let created = 0;
  supabaseFactory.anon = (() => {
    created++;
    return { auth: { signInWithPassword: async () => ({ data: { session: null, user: null }, error: { message: 'x' } }) } };
  }) as any;
  const api = supertest(createApp(testEnv()));
  await api.post('/api/auth/login').send({ email: 'a@example.com', password: 'secret123' });
  await api.post('/api/auth/login').send({ email: 'b@example.com', password: 'secret123' });
  assert.equal(created, 2);
});

test('profile GET queries with the caller token and verified auth-user ID only', async () => {
  mockGetUser();
  const calls: any[] = [];
  let token = '';
  supabaseFactory.forToken = ((t: string) => { token = t; return mockQuery({ data: { id: 1 }, error: null }, calls); }) as any;

  const res = await supertest(createApp(testEnv()))
    .get('/api/profile/me?email=bob@example.com')
    .set('Authorization', `Bearer ${VALID_JWT}`);

  assert.equal(res.status, 200);
  assert.equal(token, VALID_JWT);
  assert.deepEqual(calls.find((c) => c[0] === 'eq'), ['eq', 'auth_user_id', 'user-A']);
});

test('profile PATCH rejects unknown fields such as role/email (mass assignment)', async () => {
  mockGetUser();
  const res = await supertest(createApp(testEnv()))
    .patch('/api/profile/me')
    .set('Authorization', `Bearer ${VALID_JWT}`)
    .send({ firstName: 'A', role: 'admin' });
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'validation_error');
});

// ---------- validation & errors ----------
test('invalid login payload -> 400 validation_error (not 500)', async () => {
  const res = await supertest(createApp(testEnv())).post('/api/auth/login').send({ email: 'nope' });
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'validation_error');
});

test('malformed JSON -> 400', async () => {
  const res = await supertest(createApp(testEnv()))
    .post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
  assert.equal(res.status, 400);
  assert.equal(res.body.code, 'bad_json');
});

// ---------- enumeration safety ----------
test('password reset response is identical whether or not Supabase errors, and uses APP_URL', async () => {
  let redirect = '';
  const mk = (err: unknown) => (() => ({
    auth: { resetPasswordForEmail: async (_e: string, o: any) => { redirect = o.redirectTo; return { error: err }; } }
  })) as any;
  const api = supertest(createApp(testEnv()));

  supabaseFactory.anon = mk(null);
  const a = await api.post('/api/auth/password-reset').set('Host', 'evil.example').send({ email: 'x@example.com' });
  supabaseFactory.anon = mk({ message: 'User not found' });
  const b = await api.post('/api/auth/password-reset').send({ email: 'y@example.com' });

  assert.equal(a.status, 200);
  assert.equal(b.status, 200);
  assert.equal(a.body.message, b.body.message);
  assert.equal(redirect, 'https://shop.example.com/reset-password');
});

test('register with an existing email returns the same shape as success', async () => {
  supabaseFactory.anon = (() => ({
    auth: { signUp: async () => ({ data: {}, error: { code: 'user_already_exists', message: 'User already registered' } }) }
  })) as any;
  const res = await supertest(createApp(testEnv()))
    .post('/api/auth/register').send({ email: 'a@example.com', password: 'longpassword', firstName: 'A' });
  assert.equal(res.status, 200);
  assert.equal(res.body.needsEmailVerification, true);
});

// ---------- rate limiting ----------
test('global API rate limiter blocks excess requests', async () => {
  const api = supertest(createApp(testEnv({ RATE_LIMIT_MAX: 1 })));
  assert.equal((await api.get('/api/health')).status, 200);
  assert.equal((await api.get('/api/health')).status, 429);
});

test('auth limiter is stricter than the global limiter', async () => {
  supabaseFactory.anon = (() => ({ auth: { signInWithPassword: async () => ({ data: {}, error: { message: 'x' } }) } })) as any;
  const api = supertest(createApp(testEnv({ AUTH_RATE_LIMIT_MAX: 2 })));
  const body = { email: 'a@example.com', password: 'secret123' };
  assert.equal((await api.post('/api/auth/login').send(body)).status, 401);
  assert.equal((await api.post('/api/auth/login').send(body)).status, 401);
  assert.equal((await api.post('/api/auth/login').send(body)).status, 429);
  assert.equal((await api.get('/api/health')).status, 200);
});

// ---------- CORS / headers / env ----------
test('CORS allows configured origin only; security headers present', async () => {
  const api = supertest(createApp(testEnv()));
  const ok = await api.get('/api/health').set('Origin', 'http://localhost:5173');
  const bad = await api.get('/api/health').set('Origin', 'https://evil.example');
  assert.equal(ok.headers['access-control-allow-origin'], 'http://localhost:5173');
  assert.equal(bad.headers['access-control-allow-origin'], undefined);
  assert.equal(ok.headers['x-powered-by'], undefined);
  assert.ok(ok.headers['x-content-type-options']);
});

test('production env fails fast on missing or placeholder secrets and never echoes values', () => {
  assert.throws(() => loadEnv({ NODE_ENV: 'production' } as NodeJS.ProcessEnv), /SUPABASE_URL/);
  const secret = 'super-secret-value-should-not-leak';
  try {
    loadEnv({
      NODE_ENV: 'production', SUPABASE_URL: 'https://x.supabase.co', SUPABASE_ANON_KEY: secret,
      CORS_ORIGIN: 'http://localhost:5173', APP_URL: 'https://shop.example.com'
    } as NodeJS.ProcessEnv);
    assert.fail('should throw');
  } catch (e) {
    assert.match((e as Error).message, /CORS_ORIGIN/);
    assert.ok(!(e as Error).message.includes(secret));
  }
});

test('unsafe x-request-id is replaced', async () => {
  const res = await supertest(createApp(testEnv())).get('/api/health').set('x-request-id', '<script>alert(1)</script>');
  assert.match(res.headers['x-request-id'], /^[0-9a-f-]{36}$/);
});
