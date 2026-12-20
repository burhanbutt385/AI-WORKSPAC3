import { getSupabaseAdmin } from '../config/supabase.js';

const COMPANY_ID = '11111111-1111-4111-8111-111111111111';

const DEMO_USERS = [
  { id: '20000000-0000-4000-8000-000000000001', email: 'admin@apexnova.demo', role: 'ADMIN', fullName: 'Ayesha Siddiqui' },
  { id: '20000000-0000-4000-8000-000000000002', email: 'pm1@apexnova.demo', role: 'PROJECT_MANAGER', fullName: 'Omar Farooq' },
  { id: '20000000-0000-4000-8000-000000000003', email: 'pm2@apexnova.demo', role: 'PROJECT_MANAGER', fullName: 'Sana Tariq' },
  { id: '20000000-0000-4000-8000-000000000004', email: 'fe.head@apexnova.demo', role: 'TEAM_HEAD', fullName: 'Bilal Ahmed' },
  { id: '20000000-0000-4000-8000-000000000005', email: 'be.head@apexnova.demo', role: 'TEAM_HEAD', fullName: 'Hina Malik' },
  { id: '20000000-0000-4000-8000-000000000006', email: 'qa.head@apexnova.demo', role: 'TEAM_HEAD', fullName: 'Zainab Raza' },
  { id: '20000000-0000-4000-8000-000000000007', email: 'dev1@apexnova.demo', role: 'DEVELOPER', fullName: 'Hamza Khan' },
  { id: '20000000-0000-4000-8000-000000000008', email: 'dev2@apexnova.demo', role: 'DEVELOPER', fullName: 'Mariam Noor' },
  { id: '20000000-0000-4000-8000-000000000009', email: 'dev3@apexnova.demo', role: 'DEVELOPER', fullName: 'Usman Ali' },
  { id: '20000000-0000-4000-8000-000000000010', email: 'dev4@apexnova.demo', role: 'DEVELOPER', fullName: 'Fatima Zahra' },
  { id: '20000000-0000-4000-8000-000000000011', email: 'client1@medcore.demo', role: 'CLIENT', fullName: 'Dr. Kamran Iqbal' },
  { id: '20000000-0000-4000-8000-000000000012', email: 'client2@finpulse.demo', role: 'CLIENT', fullName: 'Nadia Hussain' },
];

/**
 * Creates (or updates) the 12 demo Supabase Auth users with fixed IDs and the
 * password from SEED_DEMO_PASSWORD, then makes sure the company + profiles exist.
 * Safe to run before OR after supabase/seed.sql (idempotent).
 * Run migrations 001-005 and rls_policies.sql first.
 */
async function main() {
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 8) {
    console.error('Set SEED_DEMO_PASSWORD (min 8 chars) in your environment before running seed:users.');
    process.exit(1);
  }

  const supabase = getSupabaseAdmin();
  let failures = 0;

  // Company must exist before profiles (FK).
  const { error: companyErr } = await supabase.from('companies').upsert(
    { id: COMPANY_ID, name: 'Apex Nova Software House', slug: 'apex-nova', industry: 'Enterprise Software Engineering', website: 'https://apexnova.example.com', status: 'ACTIVE' },
    { onConflict: 'id' }
  );
  if (companyErr) {
    console.error(`Could not upsert company (did you run migrations 001-005?): ${companyErr.message}`);
    process.exit(1);
  }

  for (const user of DEMO_USERS) {
    const attrs = {
      email: user.email,
      password: demoPassword,
      email_confirm: true,
      user_metadata: { full_name: user.fullName },
      app_metadata: { provider: 'email', providers: ['email'] },
    };

    let { error } = await supabase.auth.admin.updateUserById(user.id, attrs);
    let action = 'Updated';
    if (error && /not found/i.test(error.message)) {
      ({ error } = await supabase.auth.admin.createUser({ id: user.id, ...attrs }));
      action = 'Created';
    }
    if (error) {
      failures += 1;
      console.error(`FAILED ${user.email}: ${error.message}`);
      continue;
    }

    const { error: profileErr } = await supabase.from('profiles').upsert(
      { id: user.id, company_id: COMPANY_ID, full_name: user.fullName, email: user.email, role: user.role, status: 'ACTIVE' },
      { onConflict: 'id', ignoreDuplicates: true }
    );
    if (profileErr) {
      failures += 1;
      console.error(`Auth ok but profile failed for ${user.email}: ${profileErr.message}`);
    } else {
      console.log(`${action} ${user.email} (${user.role})`);
    }
  }

  if (failures) {
    console.error(`${failures} account(s) failed.`);
    process.exit(1);
  }
  console.log('All 12 demo accounts ready. Now run supabase/seed.sql for projects/tickets data (safe to run after this).');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
