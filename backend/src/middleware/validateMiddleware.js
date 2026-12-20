/**
 * Zod request validation middleware for body, query, and route params.
 */
export function validateRequest(schemas = {}) {
  return function validatorMiddleware(req, _res, next) {
    try {
      req.validated = req.validated || {};

      if (schemas.params) {
        const parsedParams = schemas.params.parse(req.params);
        req.validated.params = parsedParams;
        req.params = parsedParams;
      }

      if (schemas.query) {
        const parsedQuery = schemas.query.parse(req.query);
        req.validated.query = parsedQuery;
        try {
          req.query = parsedQuery;
        } catch {
          // Express 5 exposes req.query as a read-only getter; controllers can use req.validated.query
        }
      }

      if (schemas.body) {
        const parsedBody = schemas.body.parse(req.body);
        req.validated.body = parsedBody;
        req.body = parsedBody;
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
