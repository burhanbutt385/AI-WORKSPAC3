import { getSupabaseAdmin } from '../config/supabase.js';
import { AppError } from '../utils/AppError.js';
import { ROLES } from '../constants/roles.js';

/**
 * Extracts Bearer JWT, verifies it with Supabase Auth, and hydrates req.user from profiles.
 */
export async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      throw new AppError('Missing or invalid Authorization header', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new AppError('Authentication token is required', 401, 'UNAUTHORIZED');
    }

    const supabase = getSupabaseAdmin();
    const { data: authData, error: authError } = await supabase.auth.getUser(token);

    if (authError || !authData?.user) {
      throw new AppError('Invalid or expired authentication token', 401, 'INVALID_TOKEN');
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id, company_id, full_name, email, role, avatar_url, skills, experience_summary, status')
      .eq('id', authData.user.id)
      .single();

    if (profileError || !profile) {
      throw new AppError('User profile not found', 403, 'PROFILE_NOT_FOUND');
    }

    if (profile.status !== 'ACTIVE') {
      throw new AppError('Your account is currently inactive or suspended', 403, 'ACCOUNT_INACTIVE');
    }

    let clientRecord = null;
    if (profile.role === ROLES.CLIENT) {
      const { data: clientData } = await supabase
        .from('clients')
        .select('id, client_name, company_name, status')
        .eq('user_id', profile.id)
        .eq('company_id', profile.company_id)
        .maybeSingle();
      clientRecord = clientData || null;
    }

    req.accessToken = token;
    req.user = {
      ...profile,
      client_id: clientRecord?.id || null,
      client_profile: clientRecord,
    };

    return next();
  } catch (error) {
    return next(error);
  }
}
