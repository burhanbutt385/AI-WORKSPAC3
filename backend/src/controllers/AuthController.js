import { getSupabaseAdmin, getSupabaseAuthClient } from '../config/supabase.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { ActivityLogModel } from '../models/ActivityLogModel.js';

export const AuthController = {
  async login(req, res) {
    const { email, password } = req.body;
    const authClient = getSupabaseAuthClient();
    const adminClient = getSupabaseAdmin();

    const { data, error } = await authClient.auth.signInWithPassword({ email, password });
    if (error || !data?.session || !data?.user) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const { data: profile, error: profileErr } = await adminClient
      .from('profiles')
      .select('id, company_id, full_name, email, role, avatar_url, skills, experience_summary, status')
      .eq('id', data.user.id)
      .single();

    if (profileErr || !profile) {
      throw new AppError('User profile not provisioned', 403, 'PROFILE_NOT_FOUND');
    }

    if (profile.status !== 'ACTIVE') {
      throw new AppError('Account is inactive or suspended', 403, 'ACCOUNT_INACTIVE');
    }

    let clientProfile = null;
    if (profile.role === 'CLIENT') {
      const { data: clientData } = await adminClient
        .from('clients')
        .select('id, client_name, company_name, status')
        .eq('user_id', profile.id)
        .eq('company_id', profile.company_id)
        .maybeSingle();
      clientProfile = clientData || null;
    }

    await ActivityLogModel.record({
      companyId: profile.company_id,
      actorId: profile.id,
      action: 'USER_LOGIN',
      entityType: 'auth',
      entityId: profile.id,
    });

    return sendSuccess(res, {
      message: 'Signed in successfully',
      data: {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresAt: data.session.expires_at,
        user: {
          ...profile,
          client_id: clientProfile?.id || null,
          client_profile: clientProfile,
        },
      },
    });
  },

  async refresh(req, res) {
    const { refreshToken } = req.body;
    const authClient = getSupabaseAuthClient();
    const { data, error } = await authClient.auth.refreshSession({ refresh_token: refreshToken });
    if (error || !data?.session) {
      throw new AppError('Session refresh failed', 401, 'INVALID_REFRESH_TOKEN');
    }
    return sendSuccess(res, {
      message: 'Session refreshed',
      data: {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        expiresAt: data.session.expires_at,
      },
    });
  },

  async me(req, res) {
    return sendSuccess(res, {
      message: 'Authenticated profile retrieved',
      data: req.user,
    });
  },

  async logout(req, res) {
    await ActivityLogModel.record({
      companyId: req.user.company_id,
      actorId: req.user.id,
      action: 'USER_LOGOUT',
      entityType: 'auth',
      entityId: req.user.id,
    });

    return sendSuccess(res, { message: 'Signed out successfully' });
  },
};
