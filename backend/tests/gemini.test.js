import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { IDS, installMockGemini, installMockSupabase } from './testHelpers.js';

test('Gemini AI Service, Function Calling & Error Resilience', async (t) => {
  await t.test('Requirement analysis returns structured breakdown without auto-creating tickets', async () => {
    const state = installMockSupabase();
    const initialTicketCount = state.tickets.length;

    installMockGemini(async () => ({
      text: JSON.stringify({
        projectObjectives: ['Automate pharmacy inventory'],
        functionalRequirements: ['Medicine catalog', 'Expiry alerts'],
        nonFunctionalRequirements: ['RBAC security'],
        technicalComplexity: 'MEDIUM',
        suggestedTechnologies: ['React', 'Express', 'Supabase'],
        dependencies: ['Auth module before Billing'],
        potentialRisks: ['Stock race conditions'],
        suggestedPhases: ['Phase 1 Core', 'Phase 2 Billing'],
        modules: [
          {
            moduleName: 'Inventory Module',
            summary: 'Manage stock batches',
            tasks: [
              {
                title: 'Create Inventory CRUD API',
                description: 'Endpoints for medicine batches',
                priority: 'HIGH',
                ticketType: 'FEATURE',
                requiredSkills: ['Node.js'],
                dependencies: [],
                estimatedHours: 8,
                suggestedTeam: 'Backend Team',
              },
            ],
          },
        ],
      }),
    }));

    const res = await request(app)
      .post('/api/ai/analyze-requirement')
      .set('Authorization', 'Bearer token-pm')
      .send({ requirementId: IDS.REQ_1 });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.analysis.modules[0].moduleName, 'Inventory Module');
    // Must not auto-create tickets before PM approval
    assert.equal(state.tickets.length, initialTicketCount);
  });

  await t.test('AI chat executes authorized function calls and respects CLIENT permission restrictions', async () => {
    installMockSupabase();

    let turn = 0;
    installMockGemini(async () => {
      turn += 1;
      if (turn === 1) {
        return {
          functionCalls: [{ name: 'getTeamWorkload', args: {} }],
        };
      }
      return {
        text: 'Access to internal team workload was blocked by role permissions.',
      };
    });

    const clientChat = await request(app)
      .post('/api/ai/chat')
      .set('Authorization', 'Bearer token-client1')
      .send({ message: 'Show me internal team workload' });

    assert.equal(clientChat.status, 200);
    assert.equal(clientChat.body.data.toolCalls[0].name, 'getTeamWorkload');
    assert.match(clientChat.body.data.toolCalls[0].result.error, /Clients cannot view internal team workload/i);
  });

  await t.test('Handles invalid Gemini API key, quota exhaustion, and malformed JSON gracefully', async () => {
    installMockSupabase();

    installMockGemini(async () => {
      const err = new Error('API key not valid');
      err.status = 403;
      throw err;
    });
    const authErrRes = await request(app)
      .post('/api/ai/summarize-report')
      .set('Authorization', 'Bearer token-pm')
      .send({ reportType: 'overview' });
    assert.equal(authErrRes.status, 502);
    assert.equal(authErrRes.body.error.code, 'AI_AUTH_ERROR');

    installMockGemini(async () => {
      const err = new Error('RESOURCE_EXHAUSTED: quota exceeded');
      err.status = 429;
      throw err;
    });
    const quotaRes = await request(app)
      .post('/api/ai/summarize-report')
      .set('Authorization', 'Bearer token-pm')
      .send({ reportType: 'overview' });
    assert.equal(quotaRes.status, 429);
    assert.equal(quotaRes.body.error.code, 'AI_QUOTA_EXCEEDED');

    installMockGemini(async () => ({ text: 'not valid json {{{' }));
    const badJsonRes = await request(app)
      .post('/api/ai/analyze-requirement')
      .set('Authorization', 'Bearer token-pm')
      .send({ requirementId: IDS.REQ_1 });
    assert.equal(badJsonRes.status, 502);
    assert.equal(badJsonRes.body.error.code, 'AI_INVALID_RESPONSE');
  });
});
