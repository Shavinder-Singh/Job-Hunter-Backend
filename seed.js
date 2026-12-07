require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');
const Message = require('./models/Message');

const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const pick = (a) => a[rnd(0, a.length - 1)];

// Employers (each owns a company)
const employers = [
  { name: 'Rohit Verma', email: 'employer@jobnest.in', company: 'TechNova Solutions' },
  { name: 'Simran Kaur', email: 'simran@gmail.com', company: 'Punjab Agro Foods' },
  { name: 'Ankit Mehta', email: 'ankit@growthhive.in', company: 'GrowthHive' },
  { name: 'Neha Iyer', email: 'neha@pixelplay.in', company: 'PixelPlay Studio' },
  { name: 'Harpreet Singh', email: 'harpreet@sharma-assoc.in', company: 'Sharma & Associates' },
  { name: 'Kavya Reddy', email: 'kavya@insightiq.in', company: 'InsightIQ' },
];

// [title, employerIndex, location, type, category, min LPA, max LPA, experience, skills[]]
const jobs = [
  ['React Developer', 0, 'Bengaluru', 'Full-time', 'Technology', 8, 14, '1-3 years', ['React', 'JavaScript', 'CSS']],
  ['Node.js Backend Engineer', 0, 'Hyderabad', 'Full-time', 'Technology', 10, 18, '3-5 years', ['Node.js', 'MongoDB', 'Express']],
  ['Full Stack Developer (MERN)', 0, 'Remote', 'Remote', 'Technology', 9, 16, '2-4 years', ['MongoDB', 'Express', 'React', 'Node.js']],
  ['DevOps Engineer', 0, 'Pune', 'Full-time', 'Technology', 12, 22, '3-6 years', ['AWS', 'Docker', 'CI/CD']],
  ['QA Automation Tester', 0, 'Noida', 'Full-time', 'Technology', 5, 9, '2-4 years', ['Selenium', 'Cypress', 'API Testing']],
  ['Frontend Intern', 0, 'Bengaluru', 'Internship', 'Technology', 1.2, 2.4, 'Fresher', ['HTML', 'CSS', 'JavaScript']],
  ['Sales Manager', 1, 'Jalandhar', 'Full-time', 'Sales', 5, 9, '4-6 years', ['B2B Sales', 'Negotiation', 'Team Lead']],
  ['Quality Control Officer', 1, 'Ludhiana', 'Full-time', 'Other', 3, 5, '1-3 years', ['Food Safety', 'FSSAI', 'Documentation']],
  ['Supply Chain Executive', 1, 'Amritsar', 'Full-time', 'Other', 3.5, 6, '2-4 years', ['Logistics', 'Excel', 'Vendor Management']],
  ['Area Sales Executive', 1, 'Jalandhar', 'Full-time', 'Sales', 2.8, 4.5, '0-2 years', ['Field Sales', 'Distribution']],
  ['Digital Marketing Executive', 2, 'Mumbai', 'Full-time', 'Marketing', 3, 5, '0-2 years', ['SEO', 'Google Ads', 'Content']],
  ['Performance Marketing Lead', 2, 'Gurugram', 'Full-time', 'Marketing', 12, 20, '5-8 years', ['Meta Ads', 'Analytics', 'Budgeting']],
  ['Content Writer', 2, 'Remote', 'Remote', 'Marketing', 3, 6, '1-3 years', ['Copywriting', 'SEO', 'Editing']],
  ['Social Media Manager', 2, 'Chandigarh', 'Full-time', 'Marketing', 4, 7, '2-4 years', ['Instagram', 'Reels', 'Community']],
  ['UI/UX Design Intern', 3, 'Chandigarh', 'Internship', 'Design', 1.2, 2.4, 'Fresher', ['Figma', 'Prototyping']],
  ['Senior Product Designer', 3, 'Bengaluru', 'Full-time', 'Design', 15, 26, '5-8 years', ['Figma', 'Design Systems', 'Research']],
  ['Graphic Designer', 3, 'Delhi', 'Contract', 'Design', 3.5, 6, '1-3 years', ['Photoshop', 'Illustrator', 'Branding']],
  ['Motion Graphics Artist', 3, 'Mumbai', 'Part-time', 'Design', 2.5, 4.5, '1-3 years', ['After Effects', 'Premiere Pro']],
  ['Accountant', 4, 'Ludhiana', 'Full-time', 'Finance', 3, 5, '2-3 years', ['Tally', 'GST', 'Excel']],
  ['Chartered Accountant (Audit)', 4, 'Chandigarh', 'Full-time', 'Finance', 9, 15, '3-5 years', ['Audit', 'Taxation', 'IFRS']],
  ['Accounts Assistant', 4, 'Jalandhar', 'Part-time', 'Finance', 1.8, 3, 'Fresher', ['Tally', 'Billing']],
  ['GST & Compliance Executive', 4, 'Delhi', 'Full-time', 'Finance', 3.5, 6, '1-3 years', ['GST Filing', 'TDS', 'ROC']],
  ['Data Analyst', 5, 'Gurugram', 'Contract', 'Technology', 6, 10, '1-3 years', ['SQL', 'Power BI', 'Python']],
  ['Machine Learning Engineer', 5, 'Bengaluru', 'Full-time', 'Technology', 14, 28, '3-6 years', ['Python', 'PyTorch', 'MLOps']],
  ['Business Analyst', 5, 'Pune', 'Full-time', 'Technology', 7, 12, '2-4 years', ['Requirements', 'SQL', 'Stakeholders']],
  ['Customer Support Associate', 5, 'Pune', 'Part-time', 'Support', 2, 3.5, 'Fresher', ['Communication', 'CRM']],
  ['Technical Support Engineer', 5, 'Hyderabad', 'Full-time', 'Support', 3.5, 6.5, '1-2 years', ['Troubleshooting', 'Ticketing', 'Networking']],
  ['Corporate Trainer', 2, 'Remote', 'Contract', 'Education', 4, 8, '3-5 years', ['Training', 'Presentation', 'Soft Skills']],
  ['Maths Teacher (Online)', 3, 'Remote', 'Part-time', 'Education', 2, 4, '1-3 years', ['Teaching', 'Maths', 'Zoom']],
  ['Hospital Administrator', 4, 'Chandigarh', 'Full-time', 'Healthcare', 5, 8, '3-5 years', ['Operations', 'Billing', 'Compliance']],
  ['Staff Nurse', 4, 'Jalandhar', 'Full-time', 'Healthcare', 2.4, 4, '1-3 years', ['Patient Care', 'ICU', 'BLS']],
];

const about = (t, c, cat) => `${c} is looking for a ${t} to join our growing team.\n\nWhat you will do:\n- Own your area of work from planning to delivery\n- Work closely with colleagues across teams and share progress regularly\n- Keep quality high and improve how we work every month\n\nWhat we are looking for:\n- Solid hands-on experience in ${cat.toLowerCase()} or a closely related field\n- Clear communication and a habit of finishing what you start\n- Willingness to learn new tools and take feedback\n\nWhat you get:\n- Fair, on-time salary and performance bonus\n- Learning budget and clear growth path\n- Friendly workplace, paid leaves and festival holidays`;

const seekers = [
  ['Aarav Sharma', 'seeker@jobnest.in', 'Delhi', 'Frontend developer, 2 years experience', ['React', 'JavaScript', 'CSS']],
  ['Gurleen Kaur', 'gurleen@gmail.com', 'Jalandhar', 'Commerce graduate looking for accounts roles', ['Tally', 'GST', 'Excel']],
  ['Mohit Yadav', 'mohit@gmail.com', 'Pune', 'Fresher in digital marketing', ['SEO', 'Canva', 'Copywriting']],
  ['Priya Nair', 'priya@gmail.com', 'Bengaluru', 'UI/UX designer, 3 years', ['Figma', 'Research', 'Prototyping']],
  ['Jaspreet Singh', 'jaspreet@gmail.com', 'Ludhiana', 'Sales professional, 5 years in FMCG', ['B2B Sales', 'Negotiation']],
  ['Sneha Patil', 'sneha@gmail.com', 'Mumbai', 'Data analyst, 1 year', ['SQL', 'Python', 'Power BI']],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Clearing old data…');
  await Promise.all([User.deleteMany({}), Job.deleteMany({}), Application.deleteMany({}), Message.deleteMany({})]);

  const pw = await bcrypt.hash('password123', 10);
  const emps = await User.insertMany(employers.map((e) => ({ ...e, password: pw, role: 'employer' })));
  const seek = await User.insertMany(seekers.map(([name, email, location, headline, skills]) => ({ name, email, location, headline, skills, password: pw, role: 'seeker', phone: `+91 9${rnd(100000000, 999999999)}` })));

  const created = await Job.insertMany(jobs.map(([title, ei, location, type, category, salaryMin, salaryMax, experience, skills], i) => {
    const company = employers[ei].company;
    const d = new Date(Date.now() - rnd(0, 28) * 864e5 - i * 36e5);
    return { title, company, location, type, category, salaryMin, salaryMax, experience, skills, postedBy: emps[ei]._id, description: about(title, company, category), createdAt: d, updatedAt: d };
  }));

  // Sample applications
  const statuses = ['Applied', 'Applied', 'Applied', 'Shortlisted', 'Shortlisted', 'Rejected', 'Hired'];
  const seen = new Set();
  const apps = [];
  while (apps.length < 40) {
    const s = pick(seek), j = pick(created), key = `${s._id}-${j._id}`;
    if (seen.has(key)) continue;
    seen.add(key);
    apps.push({ job: j._id, applicant: s._id, phone: s.phone, resumeLink: 'https://drive.google.com/example-resume', coverLetter: `Hello, I am excited about the ${j.title} role at ${j.company}. I have relevant skills and would love to discuss how I can contribute.`, status: pick(statuses), createdAt: new Date(Date.now() - rnd(0, 20) * 864e5) });
  }
  await Application.insertMany(apps);

  // Some saved jobs for the demo seeker
  seek[0].savedJobs = [created[0]._id, created[2]._id, created[22]._id];
  await seek[0].save();

  console.log(`\nSeeded: ${emps.length} employers, ${seek.length} job seekers, ${created.length} jobs, ${apps.length} applications`);
  console.log('Login (password for all: password123)');
  console.log('  Employer : employer@jobnest.in');
  console.log('  Seeker   : seeker@jobnest.in');
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
