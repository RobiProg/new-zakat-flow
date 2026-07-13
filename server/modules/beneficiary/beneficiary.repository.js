import Beneficiary from './beneficiary.model.js';

export const create = async (data) => {
  return await Beneficiary.create(data);
};

export const findById = async (id) => {
  return await Beneficiary.findById(id)
    .populate('createdBy', 'name email')
    .populate('verifiedBy', 'name email')
    .populate('approvedBy', 'name email')
    .populate('verificationHistory.actor', 'name email');
};

export const findOne = async (filter) => {
  return await Beneficiary.findOne(filter);
};

export const findAndCount = async (filter = {}, { page = 1, limit = 10, sort = { createdAt: -1 } } = {}) => {
  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    Beneficiary.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('createdBy', 'name email')
      .populate('verifiedBy', 'name email')
      .populate('approvedBy', 'name email')
      .populate('verificationHistory.actor', 'name email'),
    Beneficiary.countDocuments(filter),
  ]);
  return {
    docs,
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
  };
};

export const update = async (id, updateData) => {
  return await Beneficiary.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate('createdBy', 'name email')
    .populate('verifiedBy', 'name email')
    .populate('approvedBy', 'name email')
    .populate('verificationHistory.actor', 'name email');
};

export const findMany = async (filter = {}) => {
  return await Beneficiary.find(filter);
};
