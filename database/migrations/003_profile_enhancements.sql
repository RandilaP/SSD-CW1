-- Migration 003: Add industry to employment, skills to qualifications

ALTER TABLE employment_history ADD COLUMN industry VARCHAR(100) NULL AFTER end_date;

ALTER TABLE certifications ADD COLUMN skills VARCHAR(500) NULL AFTER completion_date;
ALTER TABLE licences ADD COLUMN skills VARCHAR(500) NULL AFTER completion_date;
ALTER TABLE short_courses ADD COLUMN skills VARCHAR(500) NULL AFTER completion_date;
