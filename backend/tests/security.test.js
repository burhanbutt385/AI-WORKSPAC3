import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import request from 'supertest';
import app from '../src/app.js';
import { IDS, installMockSupabase } from './testHelpers.js';

test('Security, Cross-Company Isolation & Secret Protection', async (t) => {
  await t.test('Prevents cross-company project access', async () => {
    installMockSupabase();

    const res = await request(app)
      .get(`/api/projects/${IDS.PROJECT_OTHER_CO}`)
      .set('Authorization', 'Bearer token-admin');
    assert.equal(res.status, 404);
  });

  await t.test('Prevents CLIENT 1 from accessing CLIENT 2 project or ticket', async () => {
    installMockSupabase();

    const projRes = await request(app)
      .get(`/api/projects/${IDS.PROJECT_2}`)
      .set('Authorization', 'Bearer token-client1');
    assert.equal(projRes.status, 403);

    const ticketRes = await request(app)
      .get(`/api/tickets/${IDS.TICKET_2}`)
      .set('Authorization', 'Bearer token-client1');
    assert.equal(ticketRes.status, 403);
  });

  await t.test('Frontend source never references secret backend keys', async () => {
    const frontendSrc = path.resolve(process.cwd(), '../frontend/src');
    if (!fs.existsSync(frontendSrc)) return;

    const files = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else files.push(full);
      }
    };
    walk(frontendSrc);

    for (const file of files) {
      const text = fs.readFileSync(file, 'utf8');
      assert.equal(text.includes('GEMINI_API_KEY'), false, `Secret leak in ${file}`);
      assert.equal(text.includes('SUPABASE_SERVICE_ROLE_KEY'), false, `Service key leak in ${file}`);
    }
  });
});
