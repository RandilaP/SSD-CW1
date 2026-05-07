const { pool } = require('../src/config/database');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('Seeding database with 10 dummy alumni profiles...');

  const alumni = [
    { email: 'john.doe@example.com', first: 'John', last: 'Doe', bio: 'Passionate software engineer with 5 years of experience.', degree: 'BSc Computer Science', year: 2018, company: 'Google', role: 'Software Engineer', industry: 'Technology' },
    { email: 'jane.smith@example.com', first: 'Jane', last: 'Smith', bio: 'Data scientist specializing in machine learning and AI.', degree: 'BSc Data Science', year: 2019, company: 'Meta', role: 'Data Scientist', industry: 'Technology' },
    { email: 'robert.brown@example.com', first: 'Robert', last: 'Brown', bio: 'Cybersecurity expert focused on network defense.', degree: 'BSc Cybersecurity', year: 2017, company: 'Cisco', role: 'Security Analyst', industry: 'Telecommunications' },
    { email: 'emily.white@example.com', first: 'Emily', last: 'White', bio: 'Full-stack developer loving React and Node.js.', degree: 'BSc Software Engineering', year: 2020, company: 'Amazon', role: 'Frontend Developer', industry: 'Retail & E-commerce' },
    { email: 'michael.green@example.com', first: 'Michael', last: 'Green', bio: 'Fintech enthusiast and blockchain developer.', degree: 'BA Business Administration', year: 2016, company: 'Goldman Sachs', role: 'Analyst', industry: 'Finance & Banking' },
    { email: 'sarah.lee@example.com', first: 'Sarah', last: 'Lee', bio: 'Product manager with a background in UI/UX design.', degree: 'BA Marketing', year: 2021, company: 'Apple', role: 'Product Intern', industry: 'Technology' },
    { email: 'david.wilson@example.com', first: 'David', last: 'Wilson', bio: 'Mechanical engineer working on renewable energy.', degree: 'BEng Mechanical Engineering', year: 2015, company: 'Tesla', role: 'Design Engineer', industry: 'Energy & Utilities' },
    { email: 'lisa.taylor@example.com', first: 'Lisa', last: 'Taylor', bio: 'Cloud architect helping businesses migrate to AWS.', degree: 'BSc Information Technology', year: 2019, company: 'Microsoft', role: 'Cloud Consultant', industry: 'Consulting' },
    { email: 'james.anderson@example.com', first: 'James', last: 'Anderson', bio: 'Electrical engineer specialized in robotics.', degree: 'BEng Electrical Engineering', year: 2018, company: 'Siemens', role: 'Robotics Engineer', industry: 'Manufacturing' },
    { email: 'karen.martinez@example.com', first: 'Karen', last: 'Martinez', bio: 'Digital marketer focused on SEO and growth.', degree: 'BA Marketing', year: 2017, company: 'Netflix', role: 'Growth Lead', industry: 'Media & Entertainment' }
  ];

  const passwordHash = await bcrypt.hash('password123', 10);

  try {
    for (const a of alumni) {
      // Check if user exists
      const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [a.email]);
      let userId;

      if (existing.length === 0) {
        // 1. Create User
        const [userResult] = await pool.query(
          'INSERT INTO users (email, password_hash, role) VALUES (?, ?, ?)',
          [a.email, passwordHash, 'alumnus']
        );
        userId = userResult.insertId;
      } else {
        userId = existing[0].id;
      }

      // 2. Create/Update Profile
      await pool.query(
        `INSERT INTO alumni_profiles (user_id, first_name, last_name, biography) 
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE first_name = VALUES(first_name), last_name = VALUES(last_name), biography = VALUES(biography)`,
        [userId, a.first, a.last, a.bio]
      );

      // 3. Add Degree
      await pool.query(
        'INSERT INTO degrees (user_id, title, source_url, completion_date) VALUES (?, ?, ?, ?)',
        [userId, a.degree, 'https://example.com/cert.pdf', `${a.year}-06-01`]
      );

      // 4. Add Employment
      await pool.query(
        'INSERT INTO employment_history (user_id, company_name, role_title, industry, start_date) VALUES (?, ?, ?, ?, ?)',
        [userId, a.company, a.role, a.industry, '2022-01-01']
      );
    }

    console.log('Successfully seeded 10 alumni profiles.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seed();
