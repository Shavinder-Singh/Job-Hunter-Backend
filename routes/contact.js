const router = require('express').Router();
const Message = require('../models/Message');
const Subscriber = require('../models/Subscriber');

router.post('/', async (req, res, next) => {
  try {
    const { name, email, subject, message } = req.body;
    if (!/^\S+@\S+\.\S+$/.test(email || '')) return res.status(400).json({ message: 'Please enter a valid email' });
    await Message.create({ name, email, subject, message });
    res.status(201).json({ message: 'Thanks! We will reply within 1–2 working days.' });
  } catch (e) { next(e); }
});

router.post('/subscribe', async (req, res, next) => {
  try {
    const email = (req.body.email || '').trim();
    if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ message: 'Please enter a valid email' });
    await Subscriber.updateOne({ email: email.toLowerCase() }, { email }, { upsert: true });
    res.json({ message: 'You are subscribed to job alerts.' });
  } catch (e) { next(e); }
});

module.exports = router;
