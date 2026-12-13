CREATE TABLE IF NOT EXISTS mentorship_session_registrations (
  id TEXT PRIMARY KEY NOT NULL,
  session_id TEXT NOT NULL REFERENCES content(id) ON DELETE CASCADE,
  session_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  country TEXT NOT NULL,
  consent_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'cancelled')),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  UNIQUE(session_id, email)
);
CREATE INDEX IF NOT EXISTS mentorship_session_registrations_session_status_created_idx ON mentorship_session_registrations(session_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS mentorship_session_registrations_created_idx ON mentorship_session_registrations(created_at DESC);
