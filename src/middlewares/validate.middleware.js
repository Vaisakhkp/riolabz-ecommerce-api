const AppError = require('../utils/AppError');

const validate = (schema, property = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[property], {
    abortEarly: false, // Return all validation errors at once, not just the first one
    stripUnknown: true, // Remove unexpected fields sent by the client (security best practice)
  });

  if (error) {
    const messages = error.details.map((detail) => detail.message.replace(/"/g, ''));
    return next(new AppError(messages.join('. '), 400));
  }

  req[property] = value; // Replace with cleaned/validated data
  next();
};

module.exports = validate;