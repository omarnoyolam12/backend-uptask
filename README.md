# UpTask — Backend

API REST para **UpTask**, un administrador de proyectos colaborativo construido con Node.js, Express y MongoDB bajo una arquitectura limpia orientada al dominio (DDD simplificado). Da servicio al [fontend-uptask](https://github.com/omarnoyolam12/frontend-uptask) hecho en React.

## Vista general

La API permite registrar usuarios con confirmación por código, crear proyectos, invitar colaboradores, organizar tareas por estado y dejar notas en cada tarea. Los permisos se validan en cada petición contra la base de datos, así que quitar a un colaborador le retira el acceso de inmediato.

## Funcionalidades

- **Registro con confirmación**: código de 6 dígitos enviado por email, vigente 15 minutos y con opción de reenvío
- **Sesión segura**: access token de 15 minutos + refresh token de 7 días en cookie `httpOnly`, con rotación en cada renovación y soporte para varios dispositivos
- **Perfil de usuario**: edición de datos, cambio de contraseña (cierra todas las sesiones) y cambio de email protegido con la contraseña actual
- **Foto de perfil**: subida `multipart/form-data` validada en el backend (JPEG, PNG o WebP, máx. 2 MB) y almacenada en Cloudinary
- **Proyectos**: el creador queda como manager; eliminarlos requiere su contraseña y borra en cascada tareas y notas
- **Colaboradores**: búsqueda exacta por email o username, y alta o baja por parte del manager
- **Tareas**: cinco estados (`pending`, `on_hold`, `in_progress`, `in_review`, `completed`), con filtro por estado y cambio libre entre ellos
- **Notas**: comentarios por tarea con su autor (nombre, username y foto); solo el autor puede editarlas o borrarlas
- **Control de acceso**: un no miembro recibe 404 para no revelar que el proyecto existe; un miembro sin permiso recibe 403

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Runtime | Node.js |
| Lenguaje | TypeScript |
| Framework HTTP | Express |
| Base de datos | MongoDB |
| ODM | Mongoose |
| Autenticación | jsonwebtoken (access token) + `crypto` de Node (refresh token opaco) |
| Hash de contraseñas | bcrypt |
| Envío de correos | Resend |
| Almacenamiento de imágenes | Cloudinary |
| Subida de archivos | multer (en memoria) |
| Cookies / CORS | cookie-parser + cors |
| Despliegue | Railway |

## Arquitectura

El proyecto sigue una **Clean Architecture con DDD simplificado**. La dependencia siempre apunta hacia adentro: la presentación depende de la infraestructura y esta del dominio, nunca al revés.

```
src/
├── app.ts
├── config/                  # Variables de entorno (envs.ts)
├── data/
│   └── mongo/
│       ├── mongo.database.ts
│       └── models/          # user, confirmation-code, password-reset-code, refresh-token, project, task, note
├── domain/
│   ├── adapters/            # Contratos: PasswordHasher, TokenSigner, RefreshTokenGenerator, EmailSender, ImageStorage
│   ├── constants/           # Constantes compartidas (avatar)
│   ├── datasources/         # Contratos abstractos de acceso a datos
│   ├── dtos/                # Uno por operación: auth, users, project, task, note, shared
│   ├── entities/            # Objetos de negocio puros con fromObject()
│   ├── errors/              # CustomError (mensaje + statusCode)
│   ├── helpers/             # Utilidades de dominio (extract-id)
│   ├── repositories/        # Contratos que consumen los use cases
│   ├── services/            # Servicios de dominio (project-access)
│   └── use-cases/           # Una clase por acción de negocio
├── infrastructure/
│   ├── adapters/            # bcrypt, jose, crypto, resend, cloudinary
│   ├── datasource/mongo/    # Implementaciones con Mongoose
│   ├── email/               # layout/ y templates/ para correos
│   └── repository/          # Implementaciones que delegan en el datasource
├── presentation/
│   ├── helpers/             # handle-error y refresh-cookie
│   ├── middlewares/         # auth (Bearer token), rate-limit y upload (multer)
│   ├── modules/             # auth/, user/, project/, task/, note/ (controller.ts + routes.ts)
│   ├── routes.ts            # Monta todos los módulos bajo /api
│   └── server.ts
└── types/                   # Declaraciones de tipos (multer.d.ts)
```

**Flujo de una petición:** Route → Controller → DTO (validación) → Use case (reglas de negocio) → Repository → Datasource (Mongoose) → Entity → Respuesta

Las reglas de permisos viven en los use cases, no en los controllers. Las librerías externas (bcrypt, JWT, Cloudinary, el proveedor de correo) se esconden detrás de contratos del dominio, así que cambiar cualquiera de ellas solo toca su adapter en `infrastructure`.

## Endpoints

Todas las rutas van bajo `/api`. Excepto `/api/auth/*`, requieren `Authorization: Bearer <accessToken>`.

| Módulo | Ruta base | Operaciones principales |
|---|---|---|
| Auth | `/api/auth` | `register`, `confirm-account`, `resend-confirmation`, `login`, `refresh`, `logout` |
| Usuarios | `/api/users` | `GET/PUT /me`, `PUT /me/password`, `PUT/DELETE /me/avatar`, `GET /search?q=` |
| Proyectos | `/api/projects` | CRUD de proyectos y `GET/POST/DELETE /:projectId/collaborators` |
| Tareas | `/api/projects/:projectId/tasks` | CRUD de tareas, `PATCH /:taskId/status` y filtro `?status=` |
| Notas | `/api/projects/:projectId/tasks/:taskId/notes` | Crear, listar, editar y eliminar notas |

### Formato de respuesta

```json
// Éxito
{ "success": true, "status": 200, "message": "Proyecto creado", "data": { } }

// Error
{ "error": "Mensaje del error" }
```

### Matriz de permisos

| Acción | Manager | Colaborador | No miembro |
|---|:---:|:---:|:---:|
| Ver proyecto, tareas y notas | ✅ | ✅ | ❌ |
| Editar o eliminar el proyecto | ✅ | ❌ | ❌ |
| Agregar o quitar colaboradores | ✅ | ❌ | ❌ |
| Crear, editar o eliminar tareas | ✅ | ❌ | ❌ |
| Cambiar el estado de una tarea | ✅ | ✅ | ❌ |
| Crear notas | ✅ | ✅ | ❌ |
| Editar o eliminar notas | solo las suyas | solo las suyas | ❌ |

## Cómo ejecutarlo

```bash
# Instalar dependencias
pnpm install

# Crear el archivo de variables de entorno
cp .env.example .env

# Iniciar el servidor de desarrollo
pnpm dev
```

Se necesita una instancia de MongoDB (local, Docker o MongoDB Atlas), una cuenta de Cloudinary y una API key de Resend con un dominio verificado.

## Variables de entorno

```env
PORT=3000
NODE_ENV=development
MONGO_URL=mongodb://localhost:27017/uptask
FRONTEND_URL=http://localhost:5173

JWT_SEED=tu_secreto_para_firmar_tokens

RESEND_API_KEY=re_xxxxxxxxxxxx
EMAIL_FROM=UpTask <no-reply@tudominio.com>

CLOUDINARY_CLOUD_NAME=tu_cloud_name
CLOUDINARY_API_KEY=tu_api_key
CLOUDINARY_API_SECRET=tu_api_secret
```

## Decisiones técnicas destacadas

**Refresh token en cookie `httpOnly` con rotación**: el JavaScript del frontend no puede leerlo, lo que protege contra XSS. La cookie se limita al path `/api/auth`, cada uso de `/refresh` emite un token nuevo y reutilizar uno ya usado devuelve 401. En la base de datos solo se guarda su hash SHA-256, nunca el valor.

**403 en lugar de 401 para contraseñas incorrectas**: al borrar un proyecto o cambiar la contraseña o el email, una contraseña errónea responde 403. Así el interceptor del frontend no la confunde con una sesión expirada ni intenta renovar el token.

**Adapters en el dominio**: `PasswordHasher`, `TokenSigner`, `EmailSender` e `ImageStorage` son contratos abstractos. Gracias a eso se pudo cambiar el envío de correo a Resend (Railway bloquea SMTP en el plan Hobby) sin tocar ningún use case.

**Índices TTL de MongoDB**: los códigos de confirmación y los refresh tokens expiran solos; Mongo los borra al llegar a `expiresAt` sin necesidad de un cron.

**Borrado en cascada ordenado**: al eliminar un proyecto se borran primero las notas, luego las tareas y al final el proyecto. Sin transacciones (Mongo sin replica set), si algo falla a la mitad el proyecto sigue existiendo y la operación se puede reintentar.

**Validación de pertenencia en rutas anidadas**: cada use case comprueba que la tarea o nota pertenezca al proyecto de la URL, lo que impide acceder a recursos de otro proyecto cambiando solo un ID.

**Dominio libre de Mongoose**: los IDs se validan con un regex propio y `fromObject` convierte `_id` y los ObjectId a `string`, así las entidades no dependen del ODM.
