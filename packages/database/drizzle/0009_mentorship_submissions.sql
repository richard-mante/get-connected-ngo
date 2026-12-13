CREATE TABLE IF NOT EXISTS mentorship_submissions (
  id TEXT PRIMARY KEY NOT NULL,
  submission_type TEXT NOT NULL CHECK (submission_type IN ('mentor_application', 'mentorship_request')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  country TEXT NOT NULL,
  background TEXT NOT NULL,
  expertise TEXT,
  interests TEXT,
  years_experience INTEGER,
  motivation TEXT,
  goals TEXT,
  consent_at INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewed', 'accepted', 'declined', 'archived')),
  ip_hash TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS mentorship_submissions_type_status_created_idx ON mentorship_submissions(submission_type, status, created_at DESC);
CREATE INDEX IF NOT EXISTS mentorship_submissions_created_idx ON mentorship_submissions(created_at DESC);
