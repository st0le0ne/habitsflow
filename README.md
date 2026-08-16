# HabitsFlow

App de seguimiento de habitos. React 19 + Vite + TypeScript, con Supabase
como base de datos y sistema de login.

Tres tipos de actividad: `binary` (hecho / no hecho), `numeric` (con unidad y
objetivo) y `derrota` (habito negativo: registrarlo resta XP y sube un 50% las
metas del dia siguiente).

## Puesta en marcha

**Requisitos:** Node.js y una cuenta de Supabase (plan gratuito suficiente).

### 1. Dependencias

```bash
npm install
```

### 2. Proyecto de Supabase

Crea uno en [supabase.com](https://supabase.com) y elige una region cercana
(para Espana, `eu-west-3` Paris o `eu-central-1` Frankfurt).

### 3. Esquema de la base de datos

En el panel de Supabase, **SQL Editor**, pega el contenido de
[`schema.sql`](schema.sql) y ejecutalo. Crea las tablas `activities`, `logs` e
`historial`, los indices y las politicas de Row Level Security.

Si tu base de datos ya existe y viene de una version anterior, usa
[`migrations/001_fix_schema_and_rls.sql`](migrations/001_fix_schema_and_rls.sql)
en su lugar: es incremental e idempotente.

> **RLS no es opcional.** El navegador se conecta con la anon key, que es
> publica. Sin las politicas del `schema.sql`, cualquiera con esa clave lee la
> tabla entera. `getLogs()` hace `select('*')` sin filtro y depende por
> completo de RLS para no filtrar datos de otros usuarios.

### 4. Variables de entorno

```bash
cp .env.example .env.local
```

Rellena `VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY` con los valores de
**Settings > API**.

### 5. Arrancar

```bash
npm run dev
```

En http://localhost:3000. Si faltan las variables, la app lo dice en pantalla
en vez de quedarse en blanco.

## Despliegue en Vercel

Vite incrusta las variables `VITE_*` **en tiempo de compilacion**, no las lee
en ejecucion. Consecuencia practica: anadirlas en Vercel no basta, hay que
**volver a desplegar** para que entren en el bundle.

En el proyecto de Vercel, *Settings > Environment Variables*, anade
`VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY`, y lanza un redeploy.

## Estructura

```
App.tsx              Estado global, rutas, calculo de XP y niveles
components/          Auth, HabitCard, LogEntry, MobileLayout,
                     MonthCalendarView, WeeklyNav
services/supabase.ts Toda la capa de datos y de login
services/ai.ts       Guarda conversaciones en la tabla historial
utils/stats.ts       Rachas, porcentajes de cumplimiento, penalizaciones
schema.sql           Esquema completo para una base de datos nueva
migrations/          Cambios incrementales para bases ya existentes
```

## Cosas pendientes

- `components/Calendar.tsx` esta vacio.
- `vite.config.ts` inyecta `GEMINI_API_KEY`, pero ningun modulo la usa:
  `services/ai.ts` solo escribe en Supabase, no llama a Gemini.
- `App.tsx:306` pasa `key` a `<Routes>`, que TypeScript rechaza. Funciona en
  ejecucion y parece intencionado para las transiciones de `AnimatePresence`.
- El bundle pesa 1,4 MB sin comprimir (333 kB con gzip). Se arregla con
  code-splitting por rutas si llega a molestar.
