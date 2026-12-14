CREATE TABLE IF NOT EXISTS staff_users (
  email TEXT PRIMARY KEY NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin')),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'disabled')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS staff_users_role_status_idx ON staff_users(role, status);
CREATE INDEX IF NOT EXISTS staff_users_updated_idx ON staff_users(updated_at DESC);
