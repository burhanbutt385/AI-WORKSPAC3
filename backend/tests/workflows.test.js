import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { IDS, installMockGemini, installMockSupabase } from './testHelpers.js';

test('Requirements Approval, Change Requests & Analytics Reports', async (t) => {
  await t.test('Client submits requirement and PM approves task plan into project tickets', async () => {
    const state = installMockSupabase();

    const submitRes = await request(app)
      .post('/api/requirements')
      .set('Authorization', 'Bearer token-client1')
      .send({
        projectId: IDS.PROJECT_1,
        title: 'Supplier Portal Module',
        description: 'Allow pharmacy branches to submit restock purchase orders to suppliers.',
        requiredFeatures: ['PO Creation', 'Supplier Approval'],
        priority: 'HIGH',
      });
    assert.equal(submitRes.status, 201);
    const reqId = submitRes.body.data.id;

    const approveRes = await request(app)
      .post(`/api/requirements/${reqId}/approve-plan`)
      .set('Authorization', 'Bearer token-pm')
      .send({
        projectId: IDS.PROJECT_1,
        tasks: [
          {
            title: 'Build Supplier PO API',
            description: 'REST endpoints for purchase orders',
            priority: 'HIGH',
            ticketType: 'FEATURE',
            estimatedHours: 8,
            teamId: IDS.TEAM_1,
          },
        ],
      });
    assert.equal(approveRes.status, 201);
    assert.equal(approveRes.body.data.length, 1);
    assert.ok(state.tickets.some((tk) => tk.title === 'Build Supplier PO API'));
  });

  await t.test('Change request submission, Gemini impact analysis, and PM decision', async () => {
    installMockSupabase();
    installMockGemini(async () => ({
      text: JSON.stringify({
        overallRiskLevel: 'MEDIUM',
        impactedModules: ['Billing Module'],
        impactedTicketTitles: ['Build Auth API'],
        estimatedDelayDays: 4,
        workloadImpactSummary: 'Requires 16 additional backend hours.',
        dependencyRisks: ['Invoice tax schema migration'],
        managerRecommendation: 'Approve for next sprint milestone.',
      }),
    }));

    const crCreate = await request(app)
      .post('/api/change-requests')
      .set('Authorization', 'Bearer token-client1')
      .send({
        projectId: IDS.PROJECT_1,
        title: 'Add Multi-Currency Tax Support',
        description: 'Support USD and PKR tax rules on pharmacy checkout invoices.',
        reason: 'Regional expansion requirement',
      });
    assert.equal(crCreate.status, 201);
    const crId = crCreate.body.data.id;

    const impactRes = await request(app)
      .post('/api/ai/analyze-change-impact')
      .set('Authorization', 'Bearer token-pm')
      .send({ changeRequestId: crId });
    assert.equal(impactRes.status, 200);
    assert.equal(impactRes.body.data.estimatedDelayDays, 4);

    const decideRes = await request(app)
      .patch(`/api/change-requests/${crId}/status`)
      .set('Authorization', 'Bearer token-pm')
      .send({ status: 'APPROVED', managerNotes: 'Scheduled for Sprint 3.' });
    assert.equal(decideRes.status, 200);
    assert.equal(decideRes.body.data.status, 'APPROVED');
  });

  await t.test('Dashboard analytics and CSV export return live DB metrics', async () => {
    installMockSupabase();

    const dashRes = await request(app)
      .get('/api/reports/dashboard')
      .set('Authorization', 'Bearer token-admin');
    assert.equal(dashRes.status, 200);
    assert.equal(dashRes.body.data.summary.totalProjects, 2);

    const csvRes = await request(app)
      .get('/api/reports/export?type=projects')
      .set('Authorization', 'Bearer token-admin');
    assert.equal(csvRes.status, 200);
    assert.match(csvRes.headers['content-type'], /text\/csv/);
    assert.match(csvRes.text, /Online Pharmacy/);
  });
});
