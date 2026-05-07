-- Migration 004: Geographical data and curriculum adjustments

-- Adjust course modules to create "gaps" based on scenarios
-- Remove modern cloud/devops from official curriculum to show as gaps
UPDATE course_modules SET skills_tags = 'infrastructure,virtualization' WHERE module_code = 'CS404';

-- Ensure modules exist for other departments to show gaps there too
INSERT IGNORE INTO course_modules (module_code, module_title, skills_tags) VALUES
  ('BM101', 'Business Management', 'management,strategy,operations'),
  ('BM201', 'Financial Accounting', 'accounting,excel,finance'),
  ('BM301', 'Organizational Behavior', 'hr,leadership,culture'),
  ('BM401', 'Business Ethics', 'ethics,law,corporate-governance');
