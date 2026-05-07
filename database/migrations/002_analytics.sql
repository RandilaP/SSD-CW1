-- Migration 002: Analytics support tables

CREATE TABLE IF NOT EXISTS course_modules (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  module_code VARCHAR(20) NOT NULL UNIQUE,
  module_title VARCHAR(255) NOT NULL,
  skills_tags VARCHAR(500) NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed some example course modules for skills gap analysis
INSERT IGNORE INTO course_modules (module_code, module_title, skills_tags) VALUES
  ('CS101', 'Introduction to Programming', 'programming,python,algorithms'),
  ('CS201', 'Data Structures', 'data-structures,algorithms,java'),
  ('CS301', 'Database Systems', 'sql,database-design,normalization'),
  ('CS302', 'Web Development', 'html,css,javascript,nodejs'),
  ('CS401', 'Software Engineering', 'agile,testing,design-patterns'),
  ('CS402', 'Machine Learning', 'python,machine-learning,statistics'),
  ('CS403', 'Cybersecurity', 'security,networking,encryption'),
  ('CS404', 'Cloud Computing', 'aws,docker,devops'),
  ('CS405', 'Mobile Development', 'android,ios,react-native'),
  ('CS406', 'Data Science', 'python,data-analysis,visualization');
