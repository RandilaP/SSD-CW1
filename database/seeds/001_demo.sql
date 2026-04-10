INSERT INTO users (email, password_hash, role, email_verified)
VALUES
('admin@eastminster.ac.uk', '$2b$10$Vp9866.bJ6b45xjBAvfHhu6i0tK1bXnrXbHFs.xegoN38kFDCHH1.', 'admin', 1)
ON DUPLICATE KEY UPDATE
	password_hash = VALUES(password_hash),
	role = VALUES(role),
	email_verified = VALUES(email_verified);

INSERT INTO api_clients (name, is_active)
VALUES ('AR Client Demo', 1)
ON DUPLICATE KEY UPDATE
	is_active = VALUES(is_active);
