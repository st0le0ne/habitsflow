-- Esquema completo de HabitsFlow. Para una base de datos NUEVA.
-- Si tu base ya existe, usa migrations/001_fix_schema_and_rls.sql en su lugar.

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Actividades
CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
  name TEXT NOT NULL,
  -- 'derrota' lo usa la app (types.ts ActivityType.DERROTA) para habitos negativos.
  activity_type TEXT NOT NULL CHECK (activity_type IN ('binary', 'numeric', 'derrota')),
  frequency TEXT NOT NULL DEFAULT 'daily' CHECK (frequency IN ('daily', 'weekly', 'monthly')),
  unit_name TEXT,
  target_value NUMERIC DEFAULT 0,
  is_archived BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  color TEXT DEFAULT '#3B82F6',
  -- Nombre del icono de lucide-react, p.ej. 'Target'. Lo escribe App.tsx.
  icon TEXT DEFAULT 'Target'
);

-- Registros
CREATE TABLE IF NOT EXISTS logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_id UUID REFERENCES activities(id) ON DELETE CASCADE,
  value NUMERIC NOT NULL DEFAULT 1,
  note TEXT,
  logged_at DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- upsertLog() busca por (activity_id, logged_at) y espera una sola fila.
-- El indice unico impide duplicados que romperian ese .single().
CREATE UNIQUE INDEX IF NOT EXISTS idx_logs_activity_date ON logs(activity_id, logged_at);
CREATE INDEX IF NOT EXISTS idx_activities_user ON activities(user_id);

-- Historial de conversaciones IA
CREATE TABLE IF NOT EXISTS historial (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('user', 'model')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_historial_user ON historial(user_id);

-- ---------------------------------------------------------------
-- Row Level Security
-- El cliente usa la anon key, que es publica. Sin RLS cualquiera
-- puede leer la tabla entera. getLogs() en services/supabase.ts
-- hace select('*') sin filtro y depende enteramente de esto.
-- ---------------------------------------------------------------

ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs       ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial  ENABLE ROW LEVEL SECURITY;

CREATE POLICY activities_owner ON activities
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- logs no tiene user_id: la propiedad se deriva de la actividad padre.
CREATE POLICY logs_owner ON logs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM activities a WHERE a.id = logs.activity_id AND a.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM activities a WHERE a.id = logs.activity_id AND a.user_id = auth.uid())
  );

CREATE POLICY historial_owner ON historial
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
