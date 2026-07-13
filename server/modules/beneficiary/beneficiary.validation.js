export const validateCreateBeneficiary = (req, res, next) => {
  const {
    name,
    nid,
    phone,
    income,
    familySize,
    employment,
    address,
    location,
    housing,
  } = req.body;

  const missing = [];
  if (!name) missing.push('name');
  if (!nid) missing.push('nid');
  if (!phone) missing.push('phone');
  if (income === undefined) missing.push('income');
  if (familySize === undefined) missing.push('familySize');
  if (!employment) missing.push('employment');
  if (!address) missing.push('address');
  if (!location) missing.push('location');
  if (!housing) missing.push('housing');

  if (missing.length > 0) {
    const error = new Error(`Required fields are missing: ${missing.join(', ')}`);
    error.statusCode = 400;
    return next(error);
  }

  next();
};
