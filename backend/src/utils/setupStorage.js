import { getSupabaseAdmin } from '../config/supabase.js';
import { env } from '../config/env.js';

/** Creates the private storage bucket (idempotent). */
const supabase = getSupabaseAdmin();
const { error } = await supabase.storage.createBucket(env.supabaseStorageBucket, { public: false });
if (error && !/already exists/i.test(error.message)) {
  console.error(`Bucket creation failed: ${error.message}`);
  process.exit(1);
}
console.log(`Storage bucket "${env.supabaseStorageBucket}" is ready (private).`);
