const router = require('express').Router();
const Job = require('../models/Job');
const User = require('../models/User');
const Application = require('../models/Application');

router.get('/', async (req, res, next) => {
  try {
    const [jobs, companies, seekers, applications, categories] = await Promise.all([
      Job.countDocuments(),
      Job.distinct('company').then((c) => c.length),
      User.countDocuments({ role: 'seeker' }),
      Application.countDocuments(),
      Job.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
    ]);
    res.json({ jobs, companies, seekers, applications, categories: categories.map((c) => ({ name: c._id, count: c.count })) });
  } catch (e) { next(e); }
});

module.exports = router;
