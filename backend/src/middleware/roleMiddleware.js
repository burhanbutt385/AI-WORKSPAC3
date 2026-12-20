import { AppError } from '../utils/AppError.js';

/**
 * Restricts route access to users possessing one of the allowed system roles.
 */
export function authorizeRoles(...allowedRoles) {
  return function roleGuard(req, _res, next) {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'UNAUTHORIZED'));
    }

    if (req.user.status !== 'ACTIVE') {
      return next(new AppError('Account is inactive or suspended', 403, 'ACCOUNT_INACTIVE'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Required role: ${allowedRoles.join(' or ')}`,
          403,
          'FORBIDDEN'
        )
      );
    }

    return next();
  };
}

/**
 * Verifies that a target company_id matches the authenticated user's company.
 */
export function assertCompanyAccess(reqUser, targetCompanyId) {
  if (!reqUser?.company_id || !targetCompanyId || reqUser.company_id !== targetCompanyId) {
    throw new AppError('Cross-company access is forbidden', 403, 'COMPANY_SCOPE_VIOLATION');
  }
}
