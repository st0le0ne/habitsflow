# HabitsFlow

App de seguimiento de habitos. React 19 + Vite 6 + TypeScript, Supabase como
base de datos y login. Generada originalmente en Google AI Studio.

## Arrancar

```bash
npm run dev
```

**El puerto 3000 suele estar ocupado** por otro proyecto del usuario
("Reviews Analyzer · Audit SEO Local"). Si `npm run dev` da un puerto ya en
uso, arrancar en el 3100:

```bash
npm run dev -- --port 3100 --strictPort
```

Usar siempre `--strictPort`: sin el, Vite salta a otro puerto en silencio y se
acaba mirando la app equivocada.

**Verificar por contenido, no por codigo de respuesta.** Un `HTTP 200` en
localhost no prueba que sea esta app; comprobar que el `<title>` es
"HabitFlow Mobile".

## Infraestructura

| Que | Donde |
|---|---|
| Repo | github.com/st0le0ne/habitsflow (publico) |
| Supabase | proyecto `uhqokubgsijnztyxqfvc` |
| Vercel | proyecto **`habitsflow`** (sin guion) |
| Produccion | https://habitsflow-blue.vercel.app |

Existe un proyecto duplicado **`habits-flow`** (con guion) en Vercel: mismo
repo, detectado como Next.js, despliegues en ERROR. Es basura pendiente de
borrar. No confundirlos.

## Variables de entorno

`VITE_SUPABASE_URL` y `VITE_SUPABASE_KEY` (publishable). En local van en
`.env.local`; en Vercel estan en las tres environments.

**Vite las incrusta en tiempo de compilacion.** Cambiarlas en Vercel no surte
efecto hasta que se vuelve a desplegar. Es la causa de que la web estuviera en
blanco durante semanas.

Nunca poner la `sb_secret_` en el frontend: acabaria en el bundle que descarga
cualquier visitante, con acceso total saltandose RLS.

## Reglas del proyecto

**RLS no es opcional.** El navegador se conecta con una clave publica.
`getLogs()` en `services/supabase.ts` hace `select('*')` sin filtro de usuario
y depende por completo de las politicas de `schema.sql` para no filtrar datos
ajenos. Al anadir tablas, anadir su politica.

**`logs` no tiene `user_id`.** Su propiedad se deriva de la actividad padre via
`EXISTS`. Tenerlo en cuenta al tocar esa tabla o sus politicas.

**Cambios de esquema:** `schema.sql` es para bases nuevas; para la base que ya
existe hay que anadir un fichero incremental en `migrations/`. Mantener los dos
sincronizados.

**Tipos de actividad:** `binary`, `numeric` y `derrota`. Esta ultima es un
habito negativo: registrarla resta XP y sube un 50% las metas del dia
siguiente. El CHECK de la base de datos debe admitir los tres.

**Desplegar es hacer push a `main`.** Vercel compila desde GitHub, no desde la
carpeta local. Trabajo local sin pushear = produccion con codigo viejo.

## Pendiente

- `components/Calendar.tsx` esta vacio (68 bytes).
- `vite.config.ts` inyecta `GEMINI_API_KEY` pero ningun modulo la usa;
  `services/ai.ts` solo escribe en Supabase, no llama a Gemini.
- `App.tsx:306` pasa `key` a `<Routes>`; TypeScript lo rechaza. Funciona en
  ejecucion y parece intencionado para las transiciones de `AnimatePresence`.
- Bundle de 1,4 MB sin comprimir (333 kB gzip). Code-splitting por rutas si
  llega a molestar.
- Borrar el proyecto duplicado `habits-flow` en Vercel.
