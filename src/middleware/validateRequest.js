const { fail } = require('../lib/response');
const { isValidEmail } = require('../lib/validators');

function requireBody(fields) {
  return (req, res, next) => {
    for (const field of fields) {
      if (req.body[field] === undefined || req.body[field] === null || req.body[field] === '') {
        return fail(res, 400, `${field} is required`);
      }
    }
    return next();
  };
}

function requireEmailField(field) {
  return (req, res, next) => {
    if (!isValidEmail(String(req.body[field] || '').trim().toLowerCase())) {
      return fail(res, 400, `${field} must be a valid email`);
    }
    return next();
  };
}

function requirePositiveNumber(field) {
  return (req, res, next) => {
    const value = Number(req.body[field]);
    if (!value || value <= 0) {
      return fail(res, 400, `${field} must be a positive number`);
    }
    return next();
  };
}

function requireParamInt(field) {
  return (req, res, next) => {
    const value = Number(req.params[field]);
    if (!Number.isInteger(value) || value <= 0) {
      return fail(res, 400, `${field} must be a positive integer`);
    }
    return next();
  };
}

function requireParamEnum(field, allowedValues) {
  return (req, res, next) => {
    const value = req.params[field];
    if (!allowedValues.includes(value)) {
      return fail(res, 400, `${field} must be one of: ${allowedValues.join(', ')}`);
    }
    return next();
  };
}

function requireQueryField(field) {
  return (req, res, next) => {
    const value = req.query[field];
    if (!value) {
      return fail(res, 400, `${field} query parameter is required`);
    }
    return next();
  };
}

module.exports = {
  requireBody,
  requireEmailField,
  requirePositiveNumber,
  requireParamInt,
  requireParamEnum,
  requireQueryField
};
