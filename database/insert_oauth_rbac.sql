-- =============================================================================
--  Project   : Student View Bill History (ESD Mini Project)
--  Script    : insert_oauth_rbac.sql
--  Purpose   : Seed the two Google accounts used for the OAuth demo:
--                - ADMIN : atishey.dutt30@gmail.com
--                - USER  : atisshey.dutt09@gmail.com
--              Rows are upserted at runtime on each successful login
--              (role comes from the app.security.*-emails whitelist in
--              application.properties); this seed only pre-creates them.
--
--  Prereq    : alter_oauth_rbac.sql executed.
-- =============================================================================

USE studentDB;

START TRANSACTION;

INSERT INTO app_users (email, full_name, role, picture_url, last_login_at)
VALUES
    ('atishey.dutt30@gmail.com',   'Shailesh (Admin)', 'ADMIN', NULL, NULL),
    ('atisshey.dutt09@gmail.com', 'Shailesh (User)',  'USER',  NULL, NULL)
ON DUPLICATE KEY UPDATE
    full_name   = VALUES(full_name),
    role        = VALUES(role);

-- The Normal User must own the seeded student record (students.email is the
-- link between an OAuth account and the bill data it may see).
UPDATE students
SET email = 'atisshey.dutt09@gmail.com'
WHERE student_id = 'STU001';

COMMIT;

-- Verification
SELECT email, full_name, role FROM app_users;
SELECT student_id, email, CONCAT(first_name, ' ', last_name) AS name FROM students;
