const { pool } = require('../src/config/database');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log('Wiping database and seeding with 30+ varied alumni profiles...');

  const tables = [
    'login_events',
    'sessions',
    'email_notifications',
    'email_verification_tokens',
    'password_reset_tokens',
    'bids',
    'featured_slots',
    'event_participations',
    'sponsorship_endorsements',
    'employment_history',
    'certifications',
    'licences',
    'short_courses',
    'degrees',
    'alumni_profiles',
    'users'
  ];

  const firstNames = ['James', 'Mary', 'Robert', 'Patricia', 'John', 'Jennifer', 'Michael', 'Linda', 'William', 'Elizabeth', 'David', 'Barbara', 'Richard', 'Susan', 'Joseph', 'Jessica', 'Thomas', 'Sarah', 'Charles', 'Karen', 'Christopher', 'Nancy', 'Daniel', 'Lisa', 'Matthew', 'Betty', 'Anthony', 'Margaret', 'Mark', 'Sandra', 'Steven', 'Ashley', 'Paul', 'Kimberly', 'Andrew', 'Emily'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzales', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott'];
  
  const bios = [
    'Experienced professional focusing on innovative solutions.',
    'Passionate about building scalable systems and mentorship.',
    'Specialist in data-driven decision making and strategy.',
    'Enthusiast of modern technologies and agile methodologies.',
    'Dedicated to lifelong learning and professional growth.',
    'Creative problem solver with a background in engineering.',
    'Marketing expert with a love for analytics and branding.',
    'Cybersecurity advocate protecting digital assets globally.',
    'Software developer with a passion for open source.',
    'Cloud architect building the future of infrastructure.'
  ];

  const degrees = [
    'BSc Computer Science', 'BSc Software Engineering', 'BSc Information Technology',
    'BSc Data Science', 'BSc Cybersecurity', 'BA Business Administration',
    'BA Marketing', 'BEng Electrical Engineering', 'BEng Mechanical Engineering',
    'MSc Computer Science', 'MSc Data Science', 'MSc Cybersecurity',
    'MSc Software Engineering', 'MBA'
  ];

  const companies = [
    'Google', 'Meta', 'Microsoft', 'Amazon', 'Apple', 'Netflix', 'Tesla',
    'Goldman Sachs', 'J.P. Morgan', 'Pfizer', 'Johnson & Johnson', 'Nike',
    'Adobe', 'Salesforce', 'Uber', 'Airbnb', 'Spotify', 'IBM', 'Oracle',
    'Cisco', 'Intel', 'Samsung', 'Siemens', 'General Electric', 'Boeing'
  ];

  const roles = [
    'Software Engineer', 'Data Scientist', 'Product Manager', 'Systems Analyst',
    'Security Engineer', 'Frontend Developer', 'Backend Developer', 'UX Designer',
    'Marketing Manager', 'Business Analyst', 'Project Manager', 'DevOps Engineer',
    'Cloud Architect', 'Mechanical Engineer', 'Electrical Engineer'
  ];

  const industries = [
    'Technology', 'Finance & Banking', 'Healthcare', 'Education', 'Manufacturing',
    'Retail & E-commerce', 'Consulting', 'Telecommunications', 'Media & Entertainment',
    'Government & Public Sector', 'Energy & Utilities', 'Construction & Real Estate',
    'Transportation & Logistics', 'Nonprofit & NGO', 'Other'
  ];

  const locations = [
    'London, UK', 'Manchester, UK', 'Birmingham, UK', 'New York, USA',
    'San Francisco, USA', 'Austin, USA', 'Berlin, Germany', 'Munich, Germany',
    'Paris, France', 'Toronto, Canada', 'Sydney, Australia', 'Singapore',
    'Tokyo, Japan', 'Dublin, Ireland', 'Amsterdam, Netherlands'
  ];

  const skillsList = [
    'JavaScript', 'Python', 'Java', 'C++', 'SQL', 'React', 'Node.js',
    'Docker', 'Kubernetes', 'AWS', 'Azure', 'GCP', 'Project Management',
    'Agile', 'Scrum', 'Data Analysis', 'Machine Learning', 'Cybersecurity',
    'Networking', 'Public Speaking', 'UI/UX Design', 'SEO', 'Cloud Computing'
  ];

  const passwordHash = await bcrypt.hash('password123', 10);

  try {
    // 1. Wipe database
    console.log('Cleaning up existing data...');
    await pool.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const table of tables) {
      await pool.query(`TRUNCATE TABLE ${table}`);
    }
    await pool.query('SET FOREIGN_KEY_CHECKS = 1');

    // 2. Add Admin
    await pool.query(
      'INSERT INTO users (email, password_hash, role, email_verified) VALUES (?, ?, ?, ?)',
      ['admin@eastminster.ac.uk', passwordHash, 'admin', 1]
    );

    // 3. Seed 35 Alumni
    console.log('Seeding alumni...');
    for (let i = 0; i < 35; i++) {
      const first = firstNames[Math.floor(Math.random() * firstNames.length)];
      const last = lastNames[Math.floor(Math.random() * lastNames.length)];
      const email = `${first.toLowerCase()}.${last.toLowerCase()}${i}@eastminster.ac.uk`;
      const degree = degrees[Math.floor(Math.random() * degrees.length)];
      const year = 2010 + Math.floor(Math.random() * 15);
      const company = companies[Math.floor(Math.random() * companies.length)];
      const role = roles[Math.floor(Math.random() * roles.length)];
      const industry = industries[Math.floor(Math.random() * industries.length)];
      const location = locations[Math.floor(Math.random() * locations.length)];
      const bio = bios[Math.floor(Math.random() * bios.length)];
      
      // Select 3 random skills
      const shufSkills = [...skillsList].sort(() => 0.5 - Math.random());
      const selectedSkills = shufSkills.slice(0, 3).join(', ');

      // A. Create User
      const [uRes] = await pool.query(
        'INSERT INTO users (email, password_hash, role, email_verified) VALUES (?, ?, ?, ?)',
        [email, passwordHash, 'alumnus', 1]
      );
      const userId = uRes.insertId;

      // B. Create Profile
      await pool.query(
        'INSERT INTO alumni_profiles (user_id, first_name, last_name, biography, location, appearance_count) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, first, last, bio, location, Math.floor(Math.random() * 5)]
      );

      // C. Add Degree
      await pool.query(
        'INSERT INTO degrees (user_id, title, source_url, completion_date) VALUES (?, ?, ?, ?)',
        [userId, degree, 'https://verify.uni.ac.uk/cert/' + userId, `${year}-06-15`]
      );

      // D. Add Employment
      await pool.query(
        'INSERT INTO employment_history (user_id, company_name, role_title, industry, start_date) VALUES (?, ?, ?, ?, ?)',
        [userId, company, role, industry, `${year + 1}-01-10`]
      );

      // E. Add Certification
      await pool.query(
        'INSERT INTO certifications (user_id, title, skills, source_url, completion_date) VALUES (?, ?, ?, ?, ?)',
        [userId, 'Professional Certification in ' + shufSkills[0], selectedSkills, 'https://creds.example.com/' + userId, `${year + 2}-11-20`]
      );

      // F. Add some login events
      const loginCount = Math.floor(Math.random() * 20) + 1;
      for (let l = 0; l < loginCount; l++) {
        await pool.query('INSERT INTO login_events (user_id, logged_in_at) VALUES (?, NOW() - INTERVAL ? DAY)', [userId, Math.floor(Math.random() * 30)]);
      }
      // Update appearance_count to match loginCount as per user preference
      await pool.query('UPDATE alumni_profiles SET appearance_count = ? WHERE user_id = ?', [loginCount, userId]);
    }

    console.log('Successfully seeded 35 varied alumni profiles and 1 admin.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seed();
