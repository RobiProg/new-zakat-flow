import Donation from './donation.model.js';

export const create = async (data) => {
  return await Donation.create(data);
};

export const findById = async (id) => {
  return await Donation.findById(id)
    .populate('donor', 'name email')
    .populate('createdBy', 'name email');
};

export const findOne = async (filter) => {
  return await Donation.findOne(filter)
    .populate('donor', 'name email')
    .populate('createdBy', 'name email');
};

export const findAndCount = async (filter = {}, { page = 1, limit = 10, sort = { createdAt: -1 } } = {}) => {
  const skip = (page - 1) * limit;
  const [docs, total] = await Promise.all([
    Donation.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('donor', 'name email')
      .populate('createdBy', 'name email'),
    Donation.countDocuments(filter),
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
  return await Donation.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  })
    .populate('donor', 'name email')
    .populate('createdBy', 'name email');
};

export const getSummary = async () => {
  return await Donation.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        totalAmount: { $sum: '$amount' },
      },
    },
  ]);
};
