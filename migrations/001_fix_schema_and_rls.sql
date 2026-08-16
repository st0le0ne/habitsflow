-- Migracion para la base de datos EXISTENTE (proyecto vsbywiyaqxcpocqabxbh).
-- Ejecutar en Supabase > SQL Editor. Es idempotente: se puede repetir sin dano.
--
-- Arregla tres desajustes entre el codigo y el esquema original:
--   1. activities.icon no existia, pero App.tsx la escribe en cada insert.
--   2. El CHECK de activity_type no admitia 'derrota', que si usa la app.
--   3. No habia RLS, asi que con la anon key (publica) se leia todo.

BEGIN;

-- 1. Columna icon (nombre de icono de lucide-react)
ALTER TABLE activities ADD COLUMN IF NOT EXISTS icon TEXT DEFAULT 'Target';
UPDATE activities SET icon = 'Target' WHERE icon IS NULL;

-- 2. Admitir el tipo 'derrota'
ALTER TABLE activities DROP CONSTRAINT IF EXISTS activities_activity_type_check;
ALTER TABLE activities ADD CONSTRAINT activities_activity_type_check
  CHECK (activity_type IN ('binary', 'numeric', 'derrota'));

-- 3. Un solo registro por actividad y dia.
--    upsertLog() hace .single() sobre (activity_id, logged_at); si hay
--    duplicados esa consulta falla. Limpiar antes de crear el indice.
DELETE FROM logs a USING logs b
  WHERE a.id < b.id
    AND a.activity_id = b.activity_id
    AND a.logged_at = b.logged_at;

DROP INDEX IF EXISTS idx_logs_activity_date;
CREATE UNIQUE INDEX idx_logs_activity_date ON logs(activity_id, logged_at);

-- 4. RLS
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs       ENABLE ROW LEVEL SECURITY;
ALTER TABLE historial  ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS activities_owner ON activities;
CREATE POLICY activities_owner ON activities
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- logs no tiene user_id: la propiedad se deriva de la actividad padre.
DROP POLICY IF EXISTS logs_owner ON logs;
CREATE POLICY logs_owner ON logs
  FOR ALL USING (
    EXISTS (SELECT 1 FROM activities a WHERE a.id = logs.activity_id AND a.user_id = auth.uid())
  ) WITH CHECK (
    EXISTS (SELECT 1 FROM activities a WHERE a.id = logs.activity_id AND a.user_id = auth.uid())
  );

DROP POLICY IF EXISTS historial_owner ON historial;
CREATE POLICY historial_owner ON historial
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

COMMIT;

-- NOTA: historial.user_id admite NULL y ai.ts inserta NULL cuando no hay
-- sesion. Con esta politica esas filas quedan invisibles e ininsertables.
-- Es lo correcto, pero si quieres conservar el log anonimo hay que
-- decidir otra cosa. Filas huerfanas ya existentes:
--   SELECT count(*) FROM historial WHERE user_id IS NULL;
