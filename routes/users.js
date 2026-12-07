const router = require('express').Router();
const User = require('../models/User');
const Job = require('../models/Job');
const { protect } = require('../middleware/auth');

router.put('/profile', protect, async (req, res, next) => {
  try {
    const { name, phone, location, headline, resumeLink, company, skills } = req.body;
    const u = req.user;
    if (name) u.name = name;
    Object.assign(u, { phone, location, headline, resumeLink });
    if (u.role === 'employer' && company) u.company = company;
    u.skills = Array.isArray(skills) ? skills : String(skills || '').split(',').map((s) => s.trim()).filter(Boolean);
    await u.save();
    res.json({ message: 'Profile saved' });
  } catch (e) { next(e); }
});

router.get('/saved', protect, async (req, res, next) => {
  try {
    const u = await User.findById(req.user._id).populate({ path: 'savedJobs', options: { sort: { createdAt: -1 } } });
    res.json(u.savedJobs.filter(Boolean));
  } catch (e) { next(e); }
});

router.post('/saved/:jobId', protect, async (req, res, next) => {
  try {
    if (!(await Job.exists({ _id: req.params.jobId }))) return res.status(404).json({ message: 'Job not found' });
    const u = req.user, id = req.params.jobId;
    const has = u.savedJobs.map(String).includes(id);
    u.savedJobs = has ? u.savedJobs.filter((j) => String(j) !== id) : [...u.savedJobs, id];
    await u.save();
    res.json({ saved: u.savedJobs.map(String) });
  } catch (e) { next(e); }
});

module.exports = router;
