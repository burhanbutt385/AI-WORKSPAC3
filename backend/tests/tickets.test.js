import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { IDS, installMockSupabase } from './testHelpers.js';

test('Tickets, Comments, Progress & Two-Level Review Workflow', async (t) => {
  await t.test('Ticket creation, assignment, and developer progress logging work cleanly', async () => {
    const state = installMockSupabase();

    const createRes = await request(app)
      .post('/api/tickets')
      .set('Authorization', 'Bearer token-head')
      .send({
        projectId: IDS.PROJECT_1,
        teamId: IDS.TEAM_1,
        assignedTo: IDS.DEV1,
        title: 'Write Billing Unit Tests',
        ticketType: 'TESTING',
        priority: 'HIGH',
        estimatedHours: 5,
      });
    assert.equal(createRes.status, 201);
    const ticketId = createRes.body.data.id;

    const progRes = await request(app)
      .post('/api/progress')
      .set('Authorization', 'Bearer token-dev1')
      .send({
        ticketId,
        summary: 'Implemented initial test cases',
        percentComplete: 60,
        hoursLogged: 3,
      });
    assert.equal(progRes.status, 201);

    // Verify notification was created for assigned developer
    assert.ok(state.notifications.some((n) => n.user_id === IDS.DEV1 && n.entity_id === ticketId));
  });

  await t.test('Comments hide internal discussions from CLIENT users', async () => {
    installMockSupabase();

    const clientComments = await request(app)
      .get(`/api/comments/ticket/${IDS.TICKET_1}`)
      .set('Authorization', 'Bearer token-client1');
    assert.equal(clientComments.status, 200);
    assert.equal(clientComments.body.data.length, 1);
    assert.equal(clientComments.body.data[0].is_internal, false);

    const devComments = await request(app)
      .get(`/api/comments/ticket/${IDS.TICKET_1}`)
      .set('Authorization', 'Bearer token-dev1');
    assert.equal(devComments.status, 200);
    assert.equal(devComments.body.data.length, 2);
  });

  await t.test('Two-level review escalates from Team Head to PM and recalculates project progress', async () => {
    const state = installMockSupabase();

    const submitRes = await request(app)
      .post('/api/reviews/submit')
      .set('Authorization', 'Bearer token-dev1')
      .send({ ticketId: IDS.TICKET_1, submissionNotes: 'Ready for review' });
    assert.equal(submitRes.status, 201);
    const level1Id = submitRes.body.data.id;

    const headApprove = await request(app)
      .patch(`/api/reviews/${level1Id}/decide`)
      .set('Authorization', 'Bearer token-head')
      .send({ decision: 'APPROVED', comments: 'Code looks good', requireManagerApproval: true });
    assert.equal(headApprove.status, 200);
    assert.equal(headApprove.body.data.ticketStatus, 'IN_REVIEW');
    const level2Id = headApprove.body.data.escalatedReview.id;

    const pmApprove = await request(app)
      .patch(`/api/reviews/${level2Id}/decide`)
      .set('Authorization', 'Bearer token-pm')
      .send({ decision: 'APPROVED', comments: 'Final sign-off' });
    assert.equal(pmApprove.status, 200);
    assert.equal(pmApprove.body.data.ticketStatus, 'DONE');

    const proj = state.projects.find((p) => p.id === IDS.PROJECT_1);
    assert.equal(proj.progress_percentage, 100);
  });
});
