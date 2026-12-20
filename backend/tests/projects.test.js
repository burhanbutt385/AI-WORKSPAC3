import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { IDS, installMockSupabase } from './testHelpers.js';

test('Project & Milestone Management', async (t) => {
  await t.test('PROJECT_MANAGER can create project, assign multiple teams, and update status', async () => {
    installMockSupabase();

    const createRes = await request(app)
      .post('/api/projects')
      .set('Authorization', 'Bearer token-pm')
      .send({
        name: 'NextGen Portal',
        clientId: IDS.CLIENT_1,
        description: 'Client portal build',
        priority: 'HIGH',
        teamIds: [IDS.TEAM_1, IDS.TEAM_2],
      });

    assert.equal(createRes.status, 201);
    const projectId = createRes.body.data.id;

    const assignRes = await request(app)
      .put(`/api/projects/${projectId}/teams`)
      .set('Authorization', 'Bearer token-pm')
      .send({ teamIds: [IDS.TEAM_1] });
    assert.equal(assignRes.status, 200);
    assert.equal(assignRes.body.data.length, 1);

    const updateRes = await request(app)
      .patch(`/api/projects/${projectId}`)
      .set('Authorization', 'Bearer token-pm')
      .send({ status: 'ACTIVE' });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.status, 'ACTIVE');
  });

  await t.test('PROJECT_MANAGER can create and approve milestones', async () => {
    installMockSupabase();

    const msCreate = await request(app)
      .post('/api/milestones')
      .set('Authorization', 'Bearer token-pm')
      .send({ projectId: IDS.PROJECT_1, title: 'Beta Delivery', dueDate: '2026-12-29' });
    assert.equal(msCreate.status, 201);

    const msApprove = await request(app)
      .post(`/api/milestones/${msCreate.body.data.id}/approve`)
      .set('Authorization', 'Bearer token-pm');
    assert.equal(msApprove.status, 200);
    assert.equal(msApprove.body.data.status, 'APPROVED');
  });
});
