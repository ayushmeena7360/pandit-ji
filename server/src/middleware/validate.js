/** Parses req.body with a zod schema and replaces it with the parsed (sanitised) value. */
export const validateBody = (schema) => (req, _res, next) => {
  try {
    req.body = schema.parse(req.body ?? {});
    next();
  } catch (err) {
    next(err);
  }
};
