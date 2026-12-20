import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { installMockSupabase } from './testHelpers.js';

test('Authentication & Session Endpoints', async (t) => {
  await t.test('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.geminiModel);
  });

  await t.test('GET /api/auth/me without token returns 401', async () => {
    installMockSupabase();
    const res = await request(app).get('/api/auth/me');
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, 'UNAUTHORIZED');
  });

  await t.test('GET /api/auth/me with invalid token returns 401', async () => {
    installMockSupabase();
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer bad-token');
    assert.equal(res.status, 401);
    assert.equal(res.body.error.code, 'INVALID_TOKEN');
  });

  await t.test('Inactive profile is blocked with 403', async () => {
    const state = installMockSupabase();
    state.profiles[3].status = 'INACTIVE'; // dev1
    const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer token-dev1');
    assert.equal(res.status, 403);
    assert.equal(res.body.error.code, 'ACCOUNT_INACTIVE');
  });

  await t.test('POST /api/auth/login succeeds with valid credentials and rejects wrong password', async () => {
    installMockSupabase();
    const badRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'pm@apex.test', password: 'WrongPassword' });
    assert.equal(badRes.status, 401);

    const okRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'pm@apex.test', password: 'ValidPass123!' });
    assert.equal(okRes.status, 200);
    assert.equal(okRes.body.data.user.role, 'PROJECT_MANAGER');
    assert.ok(okRes.body.data.accessToken);
  });

  await t.test('GET /api/auth/me and POST /api/auth/logout succeed for authenticated user', async () => {
    installMockSupabase();
    const meRes = await request(app).get('/api/auth/me').set('Authorization', 'Bearer token-client1');
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.role, 'CLIENT');
    assert.ok(meRes.body.data.client_id);

    const outRes = await request(app).post('/api/auth/logout').set('Authorization', 'Bearer token-client1');
    assert.equal(outRes.status, 200);
  });
});
