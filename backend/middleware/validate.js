const validate = (requiredFields) => (req, res, next) => {
  for (const field of requiredFields) {
    if (!req.body[field] || String(req.body[field]).trim() === '') {
      return res.status(400).json({ error: `${field} is required and cannot be empty.` });
    }
  }
  next();
};

module.exports = { validate };