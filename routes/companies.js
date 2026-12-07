const router = require('express').Router();
const Job = require('../models/Job');

router.get('/', async (req, res, next) => {
  try {
    const q = req.query.q ? { company: new RegExp(req.query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') } : {};
    res.json(await Job.aggregate([
      { $match: q },
      { $group: { _id: '$company', openings: { $sum: 1 }, locations: { $addToSet: '$location' }, category: { $first: '$category' }, maxSalary: { $max: '$salaryMax' } } },
      { $project: { _id: 0, name: '$_id', openings: 1, locations: 1, category: 1, maxSalary: 1 } },
      { $sort: { openings: -1, name: 1 } },
    ]));
  } catch (e) { next(e); }
});

router.get('/:name', async (req, res, next) => {
  try {
    const jobs = await Job.find({ company: req.params.name }).sort('-createdAt');
    if (!jobs.length) return res.status(404).json({ message: 'Company not found' });
    res.json({ name: req.params.name, jobs, locations: [...new Set(jobs.map((j) => j.location))] });
  } catch (e) { next(e); }
});

module.exports = router;
