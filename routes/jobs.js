const router = require('express').Router();
const Job = require('../models/Job');
const Application = require('../models/Application');
const { protect, role } = require('../middleware/auth');

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const clean = (b) => ({
  title: b.title, company: b.company, location: b.location, type: b.type, category: b.category,
  salaryMin: Number(b.salaryMin) || 0, salaryMax: Number(b.salaryMax) || 0,
  experience: b.experience, description: b.description,
  skills: Array.isArray(b.skills) ? b.skills : String(b.skills || '').split(',').map((s) => s.trim()).filter(Boolean),
});

// List + search + filter + pagination
router.get('/', async (req, res, next) => {
  try {
    const { q, location, type, category, minSalary, sort, page = 1, limit = 9 } = req.query;
    const f = {};
    if (q) f.$or = ['title', 'company', 'description', 'skills'].map((k) => ({ [k]: new RegExp(esc(q), 'i') }));
    if (location) f.location = new RegExp(esc(location), 'i');
    if (type) f.type = type;
    if (category) f.category = category;
    if (minSalary) f.salaryMax = { $gte: Number(minSalary) };
    const p = Math.max(1, Number(page)), l = Math.min(30, Number(limit));
    const [jobs, total] = await Promise.all([
      Job.find(f).sort(sort === 'salary' ? '-salaryMax -createdAt' : '-createdAt').skip((p - 1) * l).limit(l),
      Job.countDocuments(f),
    ]);
    res.json({ jobs, total, pages: Math.ceil(total / l) || 1, page: p });
  } catch (e) { next(e); }
});

// Employer's own jobs (must be before /:id)
router.get('/mine/list', protect, role('employer'), async (req, res, next) => {
  try {
    const jobs = await Job.find({ postedBy: req.user._id }).sort('-createdAt').lean();
    const counts = await Application.aggregate([{ $match: { job: { $in: jobs.map((j) => j._id) } } }, { $group: { _id: '$job', n: { $sum: 1 } } }]);
    const map = Object.fromEntries(counts.map((c) => [String(c._id), c.n]));
    res.json(jobs.map((j) => ({ ...j, applicants: map[String(j._id)] || 0 })));
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (e) { next(e); }
});

router.post('/', protect, role('employer'), async (req, res, next) => {
  try { res.status(201).json(await Job.create({ ...clean(req.body), postedBy: req.user._id })); } catch (e) { next(e); }
});

router.put('/:id', protect, role('employer'), async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, postedBy: req.user._id });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    Object.assign(job, clean(req.body));
    await job.save();
    res.json(job);
  } catch (e) { next(e); }
});

router.delete('/:id', protect, role('employer'), async (req, res, next) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, postedBy: req.user._id });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    await Application.deleteMany({ job: job._id });
    res.json({ message: 'Job deleted' });
  } catch (e) { next(e); }
});

module.exports = router;
