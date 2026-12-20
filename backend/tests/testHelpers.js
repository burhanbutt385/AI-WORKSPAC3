import { setSupabaseClientsForTesting } from '../src/config/supabase.js';
import { setGeminiClientForTesting } from '../src/config/gemini.js';

export const IDS = {
  COMPANY_A: '11111111-1111-4111-8111-111111111111',
  COMPANY_B: '99999999-9999-4999-8999-999999999999',
  ADMIN: '20000000-0000-4000-8000-000000000001',
  PM: '20000000-0000-4000-8000-000000000002',
  TEAM_HEAD: '20000000-0000-4000-8000-000000000004',
  DEV1: '20000000-0000-4000-8000-000000000007',
  DEV2: '20000000-0000-4000-8000-000000000008',
  CLIENT_USER_1: '20000000-0000-4000-8000-000000000011',
  CLIENT_USER_2: '20000000-0000-4000-8000-000000000012',
  CLIENT_1: '30000000-0000-4000-8000-000000000001',
  CLIENT_2: '30000000-0000-4000-8000-000000000002',
  TEAM_1: '40000000-0000-4000-8000-000000000001',
  TEAM_2: '40000000-0000-4000-8000-000000000002',
  PROJECT_1: '50000000-0000-4000-8000-000000000001',
  PROJECT_2: '50000000-0000-4000-8000-000000000002',
  PROJECT_OTHER_CO: '50000000-0000-4000-8000-000000000099',
  REQ_1: '60000000-0000-4000-8000-000000000001',
  MILESTONE_1: '70000000-0000-4000-8000-000000000001',
  TICKET_1: '80000000-0000-4000-8000-000000000001',
  TICKET_2: '80000000-0000-4000-8000-000000000002',
  REVIEW_1: '81000000-0000-4000-8000-000000000001',
  REVIEW_2: '81000000-0000-4000-8000-000000000002',
  CONV_1: '82000000-0000-4000-8000-000000000001',
};

export function createSeedState() {
  return {
    companies: [
      { id: IDS.COMPANY_A, name: 'Apex Nova', slug: 'apex-nova', status: 'ACTIVE', settings: {} },
      { id: IDS.COMPANY_B, name: 'Other Corp', slug: 'other-corp', status: 'ACTIVE', settings: {} },
    ],
    profiles: [
      { id: IDS.ADMIN, company_id: IDS.COMPANY_A, full_name: 'Admin User', email: 'admin@apex.test', role: 'ADMIN', status: 'ACTIVE', skills: [] },
      { id: IDS.PM, company_id: IDS.COMPANY_A, full_name: 'PM User', email: 'pm@apex.test', role: 'PROJECT_MANAGER', status: 'ACTIVE', skills: ['Agile'] },
      { id: IDS.TEAM_HEAD, company_id: IDS.COMPANY_A, full_name: 'Team Head', email: 'head@apex.test', role: 'TEAM_HEAD', status: 'ACTIVE', skills: ['Node.js'] },
      { id: IDS.DEV1, company_id: IDS.COMPANY_A, full_name: 'Dev One', email: 'dev1@apex.test', role: 'DEVELOPER', status: 'ACTIVE', skills: ['React', 'Node.js'] },
      { id: IDS.DEV2, company_id: IDS.COMPANY_A, full_name: 'Dev Two', email: 'dev2@apex.test', role: 'DEVELOPER', status: 'ACTIVE', skills: ['PostgreSQL'] },
      { id: IDS.CLIENT_USER_1, company_id: IDS.COMPANY_A, full_name: 'Client One', email: 'client1@apex.test', role: 'CLIENT', status: 'ACTIVE', skills: [] },
      { id: IDS.CLIENT_USER_2, company_id: IDS.COMPANY_A, full_name: 'Client Two', email: 'client2@apex.test', role: 'CLIENT', status: 'ACTIVE', skills: [] },
    ],
    clients: [
      { id: IDS.CLIENT_1, company_id: IDS.COMPANY_A, user_id: IDS.CLIENT_USER_1, client_name: 'Client One', company_name: 'MedCore', email: 'client1@apex.test', status: 'ACTIVE' },
      { id: IDS.CLIENT_2, company_id: IDS.COMPANY_A, user_id: IDS.CLIENT_USER_2, client_name: 'Client Two', company_name: 'FinPulse', email: 'client2@apex.test', status: 'ACTIVE' },
    ],
    teams: [
      { id: IDS.TEAM_1, company_id: IDS.COMPANY_A, team_head_id: IDS.TEAM_HEAD, name: 'Backend Team', specialization: 'Backend', status: 'ACTIVE' },
      { id: IDS.TEAM_2, company_id: IDS.COMPANY_A, team_head_id: null, name: 'Frontend Team', specialization: 'Frontend', status: 'ACTIVE' },
    ],
    team_members: [
      { id: 'tm-1', company_id: IDS.COMPANY_A, team_id: IDS.TEAM_1, developer_id: IDS.DEV1 },
    ],
    projects: [
      { id: IDS.PROJECT_1, company_id: IDS.COMPANY_A, client_id: IDS.CLIENT_1, manager_id: IDS.PM, name: 'Online Pharmacy', description: 'Pharmacy build', status: 'ACTIVE', priority: 'HIGH', progress_percentage: 0, deadline: '2026-12-30', history: [] },
      { id: IDS.PROJECT_2, company_id: IDS.COMPANY_A, client_id: IDS.CLIENT_2, manager_id: IDS.PM, name: 'FinPulse POS', description: 'Retail POS', status: 'ACTIVE', priority: 'MEDIUM', progress_percentage: 0, deadline: '2026-12-30', history: [] },
      { id: IDS.PROJECT_OTHER_CO, company_id: IDS.COMPANY_B, client_id: IDS.CLIENT_2, manager_id: null, name: 'Secret Corp B', description: 'Isolated', status: 'ACTIVE', priority: 'HIGH', progress_percentage: 0, history: [] },
    ],
    project_teams: [
      { id: 'pt-1', company_id: IDS.COMPANY_A, project_id: IDS.PROJECT_1, team_id: IDS.TEAM_1 },
    ],
    requirements: [
      { id: IDS.REQ_1, company_id: IDS.COMPANY_A, project_id: IDS.PROJECT_1, client_id: IDS.CLIENT_1, title: 'Pharmacy System', description: 'Manage medicine stock and billing', required_features: ['Auth', 'Inventory'], status: 'SUBMITTED', priority: 'HIGH', history: [] },
    ],
    requirement_attachments: [],
    milestones: [
      { id: IDS.MILESTONE_1, company_id: IDS.COMPANY_A, project_id: IDS.PROJECT_1, title: 'M1 Core', status: 'PENDING', due_date: '2026-12-25' },
    ],
    tickets: [
      { id: IDS.TICKET_1, company_id: IDS.COMPANY_A, project_id: IDS.PROJECT_1, team_id: IDS.TEAM_1, assigned_to: IDS.DEV1, created_by: IDS.PM, title: 'Build Auth API', description: 'JWT auth', ticket_type: 'FEATURE', priority: 'HIGH', status: 'IN_PROGRESS', deadline: '2026-01-01', estimated_hours: 8, actual_hours: 2 },
      { id: IDS.TICKET_2, company_id: IDS.COMPANY_A, project_id: IDS.PROJECT_2, team_id: IDS.TEAM_2, assigned_to: IDS.DEV2, created_by: IDS.PM, title: 'POS Dashboard', description: 'Charts', ticket_type: 'FEATURE', priority: 'MEDIUM', status: 'TODO', deadline: '2026-12-28', estimated_hours: 6, actual_hours: 0 },
    ],
    ticket_comments: [
      { id: 'c-1', company_id: IDS.COMPANY_A, ticket_id: IDS.TICKET_1, author_id: IDS.DEV1, content: 'Internal stack trace note', is_internal: true, created_at: '2026-12-18T00:00:00Z' },
      { id: 'c-2', company_id: IDS.COMPANY_A, ticket_id: IDS.TICKET_1, author_id: IDS.PM, content: 'Public status update for client', is_internal: false, created_at: '2026-12-18T01:00:00Z' },
    ],
    ticket_attachments: [],
    ticket_activity_logs: [],
    progress_updates: [],
    reviews: [
      { id: IDS.REVIEW_1, company_id: IDS.COMPANY_A, ticket_id: IDS.TICKET_1, submitted_by: IDS.DEV1, reviewer_id: null, review_level: 1, decision: 'PENDING', comments: '' },
      { id: IDS.REVIEW_2, company_id: IDS.COMPANY_A, ticket_id: IDS.TICKET_1, submitted_by: IDS.DEV1, reviewer_id: null, review_level: 2, decision: 'PENDING', comments: '' },
    ],
    change_requests: [],
    notifications: [],
    ai_conversations: [
      { id: IDS.CONV_1, company_id: IDS.COMPANY_A, user_id: IDS.PM, project_id: IDS.PROJECT_1, title: 'Project Q&A', context_type: 'PROJECT' },
    ],
    ai_messages: [],
    activity_logs: [],
  };
}

class MockQueryBuilder {
  constructor(state, tableName) {
    this.state = state;
    this.tableName = tableName;
    this.op = 'select';
    this.filters = [];
    this.payload = null;
    this.rangeBounds = null;
    this.limitCount = null;
    this.singleMode = null;
    this.countMode = false;
  }

  select(_cols = '*', opts = {}) {
    if (opts?.count) this.countMode = true;
    return this;
  }

  insert(payload) {
    this.op = 'insert';
    this.payload = payload;
    return this;
  }

  upsert(payload) {
    this.op = 'insert';
    this.payload = payload;
    return this;
  }

  update(payload) {
    this.op = 'update';
    this.payload = payload;
    return this;
  }

  delete() {
    this.op = 'delete';
    return this;
  }

  eq(col, val) {
    this.filters.push((row) => row[col] === val);
    return this;
  }

  neq(col, val) {
    this.filters.push((row) => row[col] !== val);
    return this;
  }

  lt(col, val) {
    this.filters.push((row) => Boolean(row[col]) && String(row[col]) < String(val));
    return this;
  }

  in(col, vals) {
    this.filters.push((row) => (vals || []).includes(row[col]));
    return this;
  }

  or() {
    return this;
  }

  order() {
    return this;
  }

  range(from, to) {
    this.rangeBounds = [from, to];
    return this;
  }

  limit(n) {
    this.limitCount = n;
    return this;
  }

  single() {
    this.singleMode = 'single';
    return this;
  }

  maybeSingle() {
    this.singleMode = 'maybe';
    return this;
  }

  then(resolve, reject) {
    try {
      const result = this.execute();
      resolve(result);
    } catch (err) {
      if (reject) reject(err);
      else throw err;
    }
  }

  execute() {
    const table = this.state[this.tableName] || (this.state[this.tableName] = []);
    const matches = (row) => this.filters.every((fn) => fn(row));

    if (this.op === 'insert') {
      const rows = Array.isArray(this.payload) ? this.payload : [this.payload];
      const inserted = rows.map((r, idx) => ({
        id: r.id || `00000000-0000-4000-8000-${String(table.length + idx + 1).padStart(12, '0')}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...r,
      }));
      table.push(...inserted);
      const out = Array.isArray(this.payload) ? inserted : inserted[0];
      return { data: out, error: null };
    }

    if (this.op === 'update') {
      const updatedRows = [];
      for (let i = 0; i < table.length; i += 1) {
        if (matches(table[i])) {
          table[i] = { ...table[i], ...this.payload, updated_at: new Date().toISOString() };
          updatedRows.push(table[i]);
        }
      }
      if (this.singleMode === 'single') {
        return updatedRows[0]
          ? { data: updatedRows[0], error: null }
          : { data: null, error: { message: 'Not found' } };
      }
      if (this.singleMode === 'maybe') {
        return { data: updatedRows[0] || null, error: null };
      }
      return { data: updatedRows, error: null };
    }

    if (this.op === 'delete') {
      const deleted = [];
      for (let i = table.length - 1; i >= 0; i -= 1) {
        if (matches(table[i])) {
          deleted.push(table[i]);
          table.splice(i, 1);
        }
      }
      if (this.singleMode === 'maybe') {
        return { data: deleted[0] || null, error: null };
      }
      return { data: deleted, error: null };
    }

    let rows = table.filter(matches);
    const totalCount = rows.length;
    if (this.rangeBounds) {
      rows = rows.slice(this.rangeBounds[0], this.rangeBounds[1] + 1);
    } else if (this.limitCount !== null) {
      rows = rows.slice(0, this.limitCount);
    }

    if (this.singleMode === 'single') {
      return rows[0] ? { data: rows[0], error: null } : { data: null, error: { message: 'Row not found' } };
    }
    if (this.singleMode === 'maybe') {
      return { data: rows[0] || null, error: null };
    }
    return { data: rows, count: this.countMode ? totalCount : undefined, error: null };
  }
}

export function installMockSupabase(state = createSeedState()) {
  const tokenMap = {
    'token-admin': IDS.ADMIN,
    'token-pm': IDS.PM,
    'token-head': IDS.TEAM_HEAD,
    'token-dev1': IDS.DEV1,
    'token-dev2': IDS.DEV2,
    'token-client1': IDS.CLIENT_USER_1,
    'token-client2': IDS.CLIENT_USER_2,
  };

  const mockAdmin = {
    auth: {
      async getUser(token) {
        const userId = tokenMap[token];
        if (!userId) return { data: { user: null }, error: { message: 'Invalid token' } };
        return { data: { user: { id: userId } }, error: null };
      },
      admin: {
        async createUser({ email }) {
          return {
            data: { user: { id: `20000000-0000-4000-8000-${String(Date.now()).slice(-12)}`, email } },
            error: null,
          };
        },
        async deleteUser() {
          return { error: null };
        },
      },
    },
    from(tableName) {
      return new MockQueryBuilder(state, tableName);
    },
  };

  const mockAuth = {
    auth: {
      async signInWithPassword({ email, password }) {
        const user = state.profiles.find((p) => p.email === email);
        if (!user || password !== 'ValidPass123!') {
          return { data: null, error: { message: 'Invalid credentials' } };
        }
        return {
          data: {
            user: { id: user.id },
            session: { access_token: 'token-pm', refresh_token: 'refresh-pm', expires_at: 9999999999 },
          },
          error: null,
        };
      },
      async refreshSession({ refreshToken }) {
        if (refreshToken !== 'refresh-pm') return { data: null, error: { message: 'Invalid refresh token' } };
        return {
          data: { session: { access_token: 'token-pm-new', refresh_token: 'refresh-pm-new', expires_at: 9999999999 } },
          error: null,
        };
      },
    },
  };

  setSupabaseClientsForTesting({ admin: mockAdmin, auth: mockAuth });
  return state;
}

export function installMockGemini(handler) {
  setGeminiClientForTesting({
    models: {
      generateContent: handler,
    },
  });
}
