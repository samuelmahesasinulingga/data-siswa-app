-- Insert Users
-- Admin (password: admin)
INSERT INTO users (id, username, password, role) VALUES 
(1, 'admin', '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918', 'admin');

-- Guru (password: guru1, guru2)
INSERT INTO users (id, username, password, role) VALUES 
(2, 'guru1', '2770c78f51bb70e3e1e4271378c633eb06c94bc359198c208531950fb8f61900', 'guru'),
(3, 'guru2', 'c05478aad2f526db2dce958e2d2fac973a8755129a45aa016eb7d3ee287c98e0', 'guru');

-- Siswa (password: siswa1, siswa2)
INSERT INTO users (id, username, password, role) VALUES 
(4, 'siswa1', 'a102282b5ba22d361d85d002db1bb5f2435d098ba2eff3888cbb2737ee4da1b5', 'siswa'),
(5, 'siswa2', '152468b70af86c106c94e5c10c810b4f39295162fe3242cfd1c34778d428228c', 'siswa');

-- Insert Teachers
INSERT INTO teachers (id, user_id, name, nip) VALUES 
(1, 2, 'Budi Santoso, S.Pd.', '198501012010121001'),
(2, 3, 'Siti Aminah, M.Pd.', '199002022015032002');

-- Insert Classes
INSERT INTO classes (id, name, teacher_id) VALUES 
(1, '10-A', 1), -- Wali Kelas: Budi Santoso
(2, '10-B', 2); -- Wali Kelas: Siti Aminah

-- Insert Students
INSERT INTO students (id, user_id, name, class_id) VALUES 
(1, 4, 'Ahmad Rian', 1), -- Class 10-A
(2, 5, 'Chandra Wijaya', 2); -- Class 10-B
