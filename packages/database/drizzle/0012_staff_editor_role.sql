PRAGMA foreign_keys=OFF;
CREATE TABLE staff_users_new (
  email TEXT PRIMARY KEY NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin', 'editor')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
INSERT INTO staff_users_new (email,role,status,created_at,updated_at)
SELECT email,role,status,created_at,updated_at FROM staff_users;
DROP TABLE staff_users;
ALTER TABLE staff_users_new RENAME TO staff_users;
CREATE INDEX staff_users_role_status_idx ON staff_users(role, status);
CREATE INDEX staff_users_updated_idx ON staff_users(updated_at DESC);
PRAGMA foreign_keys=ON;
