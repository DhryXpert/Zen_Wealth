const { ZodError } = require("zod");

/**
 * Validates request parts ({ body, params, query }) against Zod schemas.
 * Stores parsed results on req.validated and updates req.body when body schema is present.
 */
const validate = (schemas) => (req, res, next) => {
  try {
    req.validated = req.validated || {};

    if (schemas.params) {
      req.validated.params = schemas.params.parse(req.params);
    }

    if (schemas.query) {
      req.validated.query = schemas.query.parse(req.query);
    }

    if (schemas.body) {
      const parsedBody = schemas.body.parse(req.body ?? {});
      req.validated.body = parsedBody;
      req.body = parsedBody;
    }

    next();
  } catch (err) {
    if (err instanceof ZodError) {
      const issues = err.issues || [];
      const formattedErrors = issues.map((issue) => ({
        field: issue.path.join(".") || "request",
        message: issue.message,
      }));

      return res.status(400).json({
        message: formattedErrors[0]?.message || "Validation error",
        errors: formattedErrors,
      });
    }

    next(err);
  }
};

module.exports = { validate };
