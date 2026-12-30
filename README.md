# Frontend — Portfolio Personal

Aplicación web con Next.js 16 (Pages Router) + React 19 + TailwindCSS para sitio personal con landing, autenticación, admin, blog y toolkit técnico.

## Stack

- **Next.js 16.5.3** (Pages Router), **React 19.3.1** y **TypeScript 7.1.2**
- **Tailwind CSS 4.3.5** con `@tailwindcss/postcss` y tema en `styles/globals.css`
- **Jest 30.5.2** con `next/jest`, React Testing Library y **ESLint 10.17.0**
- **Mermaid 13** para diagramas y **Tiptap 3.35.3** para edición de contenido

## Entorno de desarrollo y CI

El proyecto requiere Node.js 26.13.0 o posterior. GitHub Actions lee la versión exacta desde `.nvmrc`. Para usar la misma versión en local, ejecuta estos comandos desde la raíz de este repositorio con nvm instalado.

```bash
nvm install
nvm use
npm ci
```

El flujo `Frontend CI` valida tipos, lint, cobertura y exportación estática en pull requests y al actualizar `main`. También admite ejecución manual. La publicación en Firebase se gestiona por separado.

El alias `@typescript/native` instala el compilador TypeScript 7 como `tsc`. ESLint usa la API de TypeScript 6 bajo el alias `typescript`, según la [guía de Next.js](https://nextjs.org/docs/app/api-reference/config/eslint). Jest transforma los archivos con SWC y el chequeo de tipos se ejecuta con `npm run typecheck` y en el build.

## Variables de entorno

```bash
NEXT_PUBLIC_API_URL=http://localhost:3100
```

## Iniciar

```bash
npm run dev       # Dev server (puerto 3000)
npm run build     # Build de producción
npm run lint      # ESLint
npm run typecheck # TypeScript 7
npm run test      # Jest tests
npm run test:coverage  # Jest con coverage gates
```

### Build y rutas del blog

El build exporta la plantilla `/blog/articulo/` y genera el sitemap desde la API pública. Firebase Hosting dirige `/blog/<id>/` a Cloud Run, que inserta los metadatos y el contenido actualizado en la plantilla. Las publicaciones nuevas se sirven sin recompilar el frontend. El siguiente build incorpora sus URL al sitemap.

### Imágenes (admin / editor)

La subida de imágenes se hace **desde el frontend al backend** (POST con el archivo); el backend es el único que accede al bucket de GCP/Firebase Storage y devuelve la URL. No se exponen credenciales de GCP en el frontend. Configuración del bucket y reglas en el backend; ver [.cursor/plans/carga-imagenes-firebase-storage.plan.md](../.cursor/plans/carga-imagenes-firebase-storage.plan.md).

En el editor, escribe **Texto alternativo** antes de insertar la imagen o deja que se genere a partir del nombre de archivo. Por ejemplo, `foto_imagen_gitops.png` produce `foto imagen gitops`. Para mejorar una descripción ya publicada, selecciona la imagen en el cuerpo y abre **Imagen**. En la galería puedes editar el texto debajo de cada miniatura. Conviene describir lo que aporta cada captura, especialmente si hay varias bajo el mismo encabezado.

## Secciones disponibles

### Públicas

- `/` — Landing principal
- `/about` — Sobre mí
- `/portfolio` — Portafolio de proyectos
- `/blog` — Blog con listado y vista de detalle
- `/tools` — Toolkit técnico (14 herramientas)

### Autenticación

- `/auth/login` — Login
- `/auth/register` — Registro

### Admin (requiere JWT)

- `/admin` — Panel de administración (CRUD experiencias, skills, observabilidad)

## Herramientas (14 en 3 categorías)

### Codificación y Criptografía (5)

| Herramienta | Fuente | Ruta |
|-------------|--------|------|
| Base64 Encoder/Decoder | Backend API | `/tools/base64` |
| UUID v4 Generator | Backend API | `/tools/uuid` |
| Certificados Autofirmados | Backend API | `/tools/certs` |
| Generador RSA | Web Crypto API (client) | `/tools/rsa-keys` |
| JWT Decoder | atob() (client) | `/tools/jwt-decoder` |

### Red y DNS (5)

| Herramienta | Fuente | Ruta |
|-------------|--------|------|
| Validador de Dominio | Backend API | `/tools/domain-validator` |
| Propagación DNS | Backend API | `/tools/dns-propagation` |
| Registros de Correo | Backend API | `/tools/mail-records` |
| Blacklist Checker | Backend API | `/tools/blacklist` |
| Calculadora CIDR | Lógica pura (client) | `/tools/cidr` |

### Diagramas (3)

| Herramienta | Fuente | Ruta |
|-------------|--------|------|
| Excalidraw | @excalidraw/excalidraw | `/tools/excalidraw` |
| Mermaid | mermaid.js | `/tools/mermaid` |
| SQL Visualizer | Client-side | `/tools/sql-visualizer` |

## Testing

```bash
npm run test           # Ejecutar tests
npm run test:coverage  # Con coverage gates (85% lines, 90% functions, 70% branches)
```

## Arquitectura

- `pages/` — Rutas (24 archivos)
- `components/` — Componentes organizados por dominio (layout, common, tools, UI)
- `api/` — Módulos de consumo API con tipos y endpoints centralizados
- `context/` — AuthProvider con refresh proactivo e interceptor 401
- `utils/` — Utilidades (format-api-error, input-validation, html-content)
