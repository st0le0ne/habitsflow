
-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Update activities table
CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('binary', 'numeric')),
  frequency TEXT NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  unit_name TEXT, 
  target_value NUMERIC DEFAULT 0, 
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  color TEXT DEFAULT '#3B82F6'
);

-- Update logs table
CREATE TABLE IF NOT EXISTS logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_id UUID REFERENCES activities(id) ON DELETE CASCADE,
  value NUMERIC NOT NULL DEFAULT 1, 
  note TEXT,
  logged_at DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_logs_activity_date ON logs(activity_id, logged_at);
CREATE INDEX IF NOT EXISTS idx_activities_user ON activities(user_id);

-- AI History table
CREATE TABLE IF NOT EXISTS historial (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID, -- Can be null if generic, or linked to auth.users if we enforce it
  message TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'model')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_historial_user ON historial(user_id);

