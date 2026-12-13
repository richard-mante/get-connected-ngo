CREATE TABLE IF NOT EXISTS opportunities (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  country TEXT NOT NULL,
  education_level TEXT NOT NULL,
  opportunity_type TEXT NOT NULL,
  deadline TEXT NOT NULL,
  eligibility TEXT NOT NULL,
  requirements TEXT NOT NULL,
  instructions TEXT NOT NULL,
  application_url TEXT,
  status TEXT NOT NULL DEFAULT 'draft',
  published_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS opportunities_status_deadline_idx ON opportunities(status, deadline);
CREATE INDEX IF NOT EXISTS opportunities_category_idx ON opportunities(category);
CREATE INDEX IF NOT EXISTS opportunities_country_idx ON opportunities(country);
CREATE INDEX IF NOT EXISTS opportunities_type_idx ON opportunities(opportunity_type);
