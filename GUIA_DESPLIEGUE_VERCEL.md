# Guía para Subir el Proyecto a Vercel + PostgreSQL en la Nube

Esta guía explica paso a paso cómo desplegar la aplicación **Formulario Bambú (Fundambiente)** en **Vercel** usando una base de datos **PostgreSQL** gratuita en la nube (**Neon** o **Supabase**).

---

## 1. Crear la base de datos PostgreSQL en la nube (Neon)

Vercel no almacena bases de datos dentro del servidor de Next.js, por lo que necesitas una BD PostgreSQL externa (Neon tiene integración directa y capa gratuita):

1. Crea una cuenta gratuita en [neon.tech](https://neon.tech) (o desde el panel **Storage** de Vercel seleccionando **Neon Postgres**).
2. Crea un nuevo proyecto (por ejemplo: `formulario-bambu`).
3. Copia la cadena de conexión **Connection String** (empieza por `postgresql://...` o `postgres://...` y termina en `?sslmode=require`).

---

## 2. Subir el código a GitHub

1. Crea un repositorio nuevo en GitHub (por ejemplo: `formulario-bambu`).
2. Verifica que el archivo `.env` **NO** se suba (ya está protegido en `.gitignore`).
3. En la carpeta `c:\xampp\htdocs\formulario-bambu`, ejecuta en PowerShell:

```powershell
git init
git add .
git commit -m "Versión inicial: formulario bambú y panel administrador"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/formulario-bambu.git
git push -u origin main
```

---

## 3. Crear el proyecto en Vercel y configurar variables

1. Entra a [vercel.com](https://vercel.com), haz clic en **Add New → Project** e importa el repositorio `formulario-bambu`.
2. Antes de pulsar **Deploy**, abre la sección **Environment Variables** y agrega estas 3 variables:

| Variable | Valor recomendado |
| :--- | :--- |
| `DATABASE_URL` | Tu URL de PostgreSQL de Neon/Supabase (`postgresql://...?sslmode=require` — si usas URL pooled, añade `&pgbouncer=true`) |
| `ADMIN_PASSWORD` | `1qaz2wsx` (o una clave más segura para producción) |
| `ADMIN_SESSION_SECRET` | Una cadena larga aleatoria (ej. `mi-secreto-fundambiente-2026-xyz`) |

3. Haz clic en **Deploy**.
   - El comando `build` del proyecto ya ejecuta automáticamente `prisma generate && next build`.

---

## 4. Crear las tablas en la base de datos de producción (una sola vez)

Una vez tengas la `DATABASE_URL` de Neon/Supabase, crea las tablas ejecutando desde tu PC (cambiando temporalmente la URL o pasándola en línea):

```powershell
$env:DATABASE_URL="PEGA_AQUI_TU_URL_DE_NEON"
npx.cmd prisma db push
```

Con esto quedarán creadas las tablas `BambooRecord`, `BambooPhoto` y `SystemSetting` en tu base de datos de producción.

---

## 5. Uso diario en local (sin subir todavía)

La forma más rápida (en **una sola terminal**) es ejecutar:

```powershell
npm.cmd run local
```

Esto inicia automáticamente el servidor PostgreSQL local en el puerto `51214`, verifica las tablas con Prisma y abre Next.js en `http://localhost:3000` (y `/admin` con la clave `1qaz2wsx`).

Si prefieres hacerlo en **dos terminales separadas**:
1. **Terminal 1** (encender PostgreSQL local): `npm.cmd run db:start`
2. **Terminal 2** (iniciar la web): `npm.cmd run dev`
