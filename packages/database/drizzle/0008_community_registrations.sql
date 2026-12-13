CREATE TABLE IF NOT EXISTS community_registrations (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  country TEXT NOT NULL,
  interests TEXT NOT NULL,
  background TEXT NOT NULL,
  consent_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'archived')),
  confirmation_email_status TEXT NOT NULL DEFAULT 'not_configured',
  ip_hash TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS community_registrations_status_created_idx ON community_registrations(status, created_at DESC);
CREATE INDEX IF NOT EXISTS community_registrations_created_idx ON community_registrations(created_at DESC);
