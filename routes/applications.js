const router = require('express').Router();
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, role } = require('../middleware/auth');

// Seeker: my applications
router.get('/mine', protect, role('seeker'), async (req, res, next) => {
  try { res.json(await Application.find({ applicant: req.user._id }).populate('job').sort('-createdAt')); } catch (e) { next(e); }
});

// Check if already applied
router.get('/check/:jobId', protect, async (req, res, next) => {
  try { res.json({ applied: !!(await Application.exists({ job: req.params.jobId, applicant: req.user._id })) }); } catch (e) { next(e); }
});

// Employer: applicants for a job
router.get('/job/:jobId', protect, role('employer'), async (req, res, next) => {
  try {
    const job = await Job.findOne({ _id: req.params.jobId, postedBy: req.user._id });
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(await Application.find({ job: job._id }).populate('applicant', 'name email').sort('-createdAt'));
  } catch (e) { next(e); }
});

// Seeker: apply
router.post('/:jobId', protect, role('seeker'), async (req, res, next) => {
  try {
    if (!(await Job.exists({ _id: req.params.jobId }))) return res.status(404).json({ message: 'Job not found' });
    if (await Application.exists({ job: req.params.jobId, applicant: req.user._id }))
      return res.status(400).json({ message: 'You already applied for this job' });
    const { phone, resumeLink, coverLetter } = req.body;
    res.status(201).json(await Application.create({ job: req.params.jobId, applicant: req.user._id, phone, resumeLink, coverLetter }));
  } catch (e) { next(e); }
});

// Employer: update status
router.patch('/:id/status', protect, role('employer'), async (req, res, next) => {
  try {
    const app = await Application.findById(req.params.id).populate('job');
    if (!app || String(app.job.postedBy) !== String(req.user._id)) return res.status(404).json({ message: 'Application not found' });
    app.status = req.body.status;
    await app.save();
    res.json(app);
  } catch (e) { next(e); }
});

module.exports = router;
