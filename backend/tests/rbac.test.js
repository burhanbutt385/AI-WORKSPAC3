import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { IDS, installMockSupabase } from './testHelpers.js';

test('Role-Based Access Control (5 Roles)', async (t) => {
  await t.test('ADMIN can register users and create teams; non-admins are blocked', async () => {
    installMockSupabase();

    const pmBlocked = await request(app)
      .post('/api/teams')
      .set('Authorization', 'Bearer token-pm')
      .send({ name: 'Mobile Team', specialization: 'Mobile' });
    assert.equal(pmBlocked.status, 403);

    const adminAllowed = await request(app)
      .post('/api/teams')
      .set('Authorization', 'Bearer token-admin')
      .send({ name: 'Mobile Team', specialization: 'Mobile' });
    assert.equal(adminAllowed.status, 201);
  });

  await t.test('CLIENT cannot access internal teams or create projects', async () => {
    installMockSupabase();

    const teamsRes = await request(app).get('/api/teams').set('Authorization', 'Bearer token-client1');
    assert.equal(teamsRes.status, 403);

    const projRes = await request(app)
      .post('/api/projects')
      .set('Authorization', 'Bearer token-client1')
      .send({ name: 'Hack Project', clientId: IDS.CLIENT_1 });
    assert.equal(projRes.status, 403);
  });

  await t.test('DEVELOPER cannot self-approve a ticket directly to DONE', async () => {
    installMockSupabase();

    const res = await request(app)
      .patch(`/api/tickets/${IDS.TICKET_1}`)
      .set('Authorization', 'Bearer token-dev1')
      .send({ status: 'DONE' });

    assert.equal(res.status, 403);
    assert.equal(res.body.error.code, 'STATUS_TRANSITION_DENIED');
  });

  await t.test('DEVELOPER cannot edit another developer ticket', async () => {
    installMockSupabase();

    const res = await request(app)
      .patch(`/api/tickets/${IDS.TICKET_2}`)
      .set('Authorization', 'Bearer token-dev1')
      .send({ status: 'IN_PROGRESS' });

    assert.equal(res.status, 403);
  });

  await t.test('TEAM_HEAD cannot approve Level 2 Project Manager review', async () => {
    installMockSupabase();

    const res = await request(app)
      .patch(`/api/reviews/${IDS.REVIEW_2}/decide`)
      .set('Authorization', 'Bearer token-head')
      .send({ decision: 'APPROVED', comments: 'Trying Level 2' });

    assert.equal(res.status, 403);
  });
});
