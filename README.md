# TallerMecanicoAPI

API REST para gestionar un taller mecánico. Maneja catálogos (marcas, modelos, servicios y problemas reportados), clientes, vehículos y órdenes de trabajo, y permite seguir el estado del carro mientras está en el taller. Tiene autenticación con JWT, dos roles y un dashboard con estadísticas rápidas.

- **.NET 10** (ASP.NET Core Web API)
- **SQL Server 2022 / LocalDB** con EF Core 10. La base se crea con scripts SQL; el proyecto no usa migraciones.
- **JWT Bearer** para autenticación y **AutoMapper** para pasar de entidades a DTOs
- **xUnit** para los tests

## Arquitectura

```
Domain/            Entidades, ids fijos (estados, roles) e interfaces de repositorio
Application/       DTOs, servicios de negocio (CRUD genérico, órdenes, auth, dashboard), AutoMapper
Infraestructure/   DbContext de EF Core, configuraciones de tablas, repositorios
TallerMecanicoAPI/ Controladores, JWT, hash de contraseñas, manejo de errores, Program.cs
Scripts/           Scripts SQL para crear la base de datos (correr en orden)
Tests/             Tests unitarios (Domain.Tests)
```

Cómo funciona:

- **Borrado lógico:** las entidades con `EstadoExistenciaId` no se borran. El DELETE las marca como *Inactivo* y un filtro global de EF las oculta en las consultas.
- **Auditoría automática:** al guardar, el `DbContext` llena `FechaCreacion`, `CreadoPorUsuarioId`, `FechaActualizacion` y `ActualizadoPorUsuarioId` con el usuario del token.
- **Totales:** el total de cada orden sale de la vista `taller.vw_TotalOrdenTrabajo` y el subtotal de cada detalle es una columna calculada en SQL.
- **Errores:** una regla de negocio rota devuelve `400`. Un valor duplicado o una FK inválida devuelve `409`. Cualquier otro error devuelve `500`. Todas las respuestas de error usan el formato `ProblemDetails`.

## Cómo correrla

### Requisitos

- .NET SDK 10
- SQL Server 2022 o LocalDB (`(localdb)\MSSQLLocalDB`)

### 1. Crear la base de datos

Crea la base vacía y corre los scripts **en orden**, una sola vez, con `sqlcmd` (o SSMS / Azure Data Studio conectado a esa base). Los scripts no crean la base: corren sobre la base a la que estés conectado, y el 01 se niega a instalar en `master`, `model`, `msdb` o `tempdb`. `-I` activa `QUOTED_IDENTIFIER`, que el script 01 necesita, y `-f 65001` lee los scripts como UTF-8 (sin él, las tildes se guardan rotas).

```powershell
sqlcmd -S "(localdb)\MSSQLLocalDB" -Q "CREATE DATABASE TallerMecanicoDB"
```

```powershell
sqlcmd -S "(localdb)\MSSQLLocalDB" -d TallerMecanicoDB -I -b -f 65001 -i Scripts\01_Taller_SQLServer2022_Schemas.sql
```

```powershell
sqlcmd -S "(localdb)\MSSQLLocalDB" -d TallerMecanicoDB -I -b -f 65001 -i Scripts\02_AgregarPasswordHash.sql
```

```powershell
sqlcmd -S "(localdb)\MSSQLLocalDB" -d TallerMecanicoDB -I -b -f 65001 -i Scripts\03_AgregarRolMecanico.sql
```

```powershell
sqlcmd -S "(localdb)\MSSQLLocalDB" -d TallerMecanicoDB -I -b -f 65001 -i Scripts\06_PermisosPantallaRoles.sql
```

Datos de prueba (opcionales):

```powershell
sqlcmd -S "(localdb)\MSSQLLocalDB" -d TallerMecanicoDB -I -b -f 65001 -i Scripts\04_DatosPrueba.sql
```

```powershell
sqlcmd -S "(localdb)\MSSQLLocalDB" -d TallerMecanicoDB -I -b -f 65001 -i Scripts\05_DatosPruebaMasivos.sql
```

| Script | Qué hace |
|---|---|
| `01_...Schemas.sql` | Crea los esquemas, las tablas, los índices y la vista de totales. Siembra los estados, el rol Administrador y el usuario `sistema` (usado para la auditoría; no puede iniciar sesión). |
| `02_AgregarPasswordHash.sql` | Agrega la columna `PasswordHash` a los usuarios. |
| `03_AgregarRolMecanico.sql` | Agrega el rol Mecanico. Se puede correr más de una vez. |
| `04_DatosPrueba.sql` | Datos ficticios de demostración (opcional). |
| `05_DatosPruebaMasivos.sql` | Datos ficticios masivos: 120 clientes, 180 vehículos, 180 órdenes (opcional). |
| `06_PermisosPantallaRoles.sql` | Permisos por pantalla para cada rol. Va después del 03. |

### Desplegar la base de datos en Somee

1. Crea la base en el panel de Somee y anota el servidor (`<nombre>.mssql.somee.com`), el nombre de la base y el usuario.
2. Corre los mismos scripts contra Somee (01 → 02 → 03 → 06; el 04 es opcional), cambiando el archivo en el comando de abajo. No corras el 05: son datos masivos y el plan gratis tiene poco espacio. Sin `-P`, `sqlcmd` pide la contraseña y no queda en el historial:

```powershell
sqlcmd -S <servidor> -U <usuario> -d <base> -I -b -f 65001 -i Scripts\01_Taller_SQLServer2022_Schemas.sql
```

   **Sin `sqlcmd`** (o si tu red no llega al servidor): pega en la herramienta de consultas SQL del panel de Somee el contenido de [`Scripts/somee/Somee_1_Instalacion.sql`](Scripts/somee/Somee_1_Instalacion.sql) (01 + 02 + 03 + 06) y, si quieres datos de demostración, el de [`Scripts/somee/Somee_2_DatosPrueba_Opcional.sql`](Scripts/somee/Somee_2_DatosPrueba_Opcional.sql) (04). Son los mismos scripts sin separadores `GO`: cada lote va dentro de `EXEC(N'...')` y el primer error detiene todo. Se generan con [`Scripts/somee/generar.ps1`](Scripts/somee/generar.ps1); vuelve a correrlo si cambias los scripts originales.

3. Apunta la API a Somee con la variable de entorno `ConnectionStrings__TallerDb` (no escribas la contraseña en `appsettings` ni en el repo). Formato: `Server=<servidor>;Database=<base>;User Id=<usuario>;Password=<contraseña>;TrustServerCertificate=True;Encrypt=True`

```powershell
[Environment]::SetEnvironmentVariable('ConnectionStrings__TallerDb', '<cadena>', 'User')
```

Notas: la base debe ser nueva (los ids fijos de estados, roles y usuario `sistema` dependen de que `IDENTITY` empiece en 1). El script 06 usa `STRING_AGG`, que requiere nivel de compatibilidad 140 o superior.

### 2. Configuración

| Clave | Dónde | Nota |
|---|---|---|
| `ConnectionStrings:TallerDb` | `appsettings.json` | Apunta a LocalDB por defecto. |
| `Jwt:Key` | `appsettings.Development.json` (solo desarrollo) o la variable de entorno `Jwt__Key` | **Obligatoria**, mínimo 32 caracteres. `appsettings.json` no la trae: sin ella la app no arranca fuera de Development. |
| `Jwt:Issuer`, `Jwt:Audience`, `Jwt:ExpiraMinutos` | `appsettings.json` | |
| `Seed:Admin:NombreUsuario` / `Password` | `appsettings.Development.json` | Si están definidos, al arrancar se crea ese administrador cuando todavía no existe. |

Para generar una clave segura y guardarla en tu usuario de Windows:

```powershell
$b = New-Object byte[] 48; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Environment]::SetEnvironmentVariable('Jwt__Key', [Convert]::ToBase64String($b), 'User')
```

Después de definirla, reinicia la terminal o Visual Studio. En producción define `Jwt__Key` en el servidor y no reutilices la clave de desarrollo.

### 3. Ejecutar

```powershell
dotnet run --project TallerMecanicoAPI --launch-profile http
```

La API queda en `http://localhost:5145`. En Development, el documento OpenAPI está en `/openapi/v1.json`.

### 4. Tests

```powershell
dotnet test TallerMecanicoAPI.slnx
```

### 5. Probar a mano

[`TallerMecanicoAPI/TallerMecanicoAPI.http`](TallerMecanicoAPI/TallerMecanicoAPI.http) trae el recorrido completo: login, crear catálogos y vehículo, crear una orden, cambiar su estado, registrar un mecánico, ver el dashboard y el seguimiento. Para usarlo, haz login y pega el token en `@token`.

### 6. Frontend (React + Vite)

```powershell
cd frontend; npm install; npm run dev
```

Abre `http://localhost:5173`. Vite reenvía `/api` a la API (`http://localhost:5145`, o la URL de `VITE_API_URL` en `frontend/.env`), así que la API tiene que estar corriendo.

## Usuarios de prueba

Credenciales de demostración para el examen. Cámbialas antes de publicar la API.

| Usuario | Contraseña | Rol | Pantallas | Cómo se crea |
|---|---|---|---|---|
| `admin` | `Admin12345!` | Administrador | todas | Al arrancar la API en Development (`Seed:Admin` en `appsettings.Development.json`). |
| `mecanico1` | `Mecanico123!` | Mecanico | catálogos, clientes, vehículos, órdenes | `POST /api/auth/registrar` con `rolId: 2` (ejemplo 9 del `.http`) o desde la pantalla Usuarios. |

`sistema` existe solo para la auditoría y no puede iniciar sesión.

**Base desplegada en Somee:** `TallerMecanicoDB` en `TallerMecanicoDB.mssql.somee.com`. Tiene los dos usuarios de arriba, los datos de demostración del script 04 (vehículos `DEMO-001` a `DEMO-004` con 4 órdenes) y el recorrido de prueba de la API (vehículo `PRB67794`, orden 5 completada).

## Flujo de uso

1. **Login.** `admin` entra con `POST /api/auth/login` o en `/login` del frontend. La respuesta trae el token, el rol y las pantallas permitidas.
2. **Catálogos** (admin): marcas, modelos, servicios con su precio base y problemas reportados.
3. **Cliente y vehículo** (admin): se registra el cliente y su vehículo con placa, marca, modelo y año.
4. **Orden de trabajo** (admin): se crea para el vehículo, con el problema reportado y los servicios. Empieza en **Pendiente**; el total sale de cantidad × precio de cada servicio.
5. **Trabajo en el taller** (`mecanico1` o admin): la orden pasa a **EnProceso** y luego a **Completada**, o a **Cancelada** antes de completarse. Ver [Estado de proceso del carro](#estado-de-proceso-del-carro).
6. **Seguimiento:** el cliente consulta el estado de su carro por placa, sin iniciar sesión (`GET /api/ordenes-trabajo/seguimiento/{placa}` o `/seguimiento` en el frontend).
7. **Dashboard** (admin): órdenes por estado, órdenes abiertas, ingresadas hoy, ingresos del mes, clientes y vehículos activos.
8. **Usuarios y roles** (admin): registrar usuarios, cambiarles el rol y decidir qué pantallas ve cada rol.

## Roles

| Acción | Administrador | Mecanico |
|---|:-:|:-:|
| Consultar catálogos, clientes, vehículos y órdenes | ✔ | ✔ |
| Crear, editar o eliminar catálogos, clientes y vehículos | ✔ | ✘ |
| Crear órdenes de trabajo | ✔ | ✘ |
| Cambiar el estado de una orden | ✔ | ✔ |
| Seguimiento del carro por placa | público (sin login) | público |
| Dashboard | ✔ | ✘ |
| Usuarios y roles (registrar, cambiar rol, permisos por pantalla) | ✔ | ✘ |

El rol viaja en el claim `role` del JWT. Sin token la API responde `401`; con un rol sin permiso, `403`. Para registrar un mecánico, usa `POST /api/auth/registrar` con el `rolId` de Mecanico (es `2` en una base nueva).

**Permisos por pantalla:** las lecturas de los roles que no son Administrador dependen de las pantallas asignadas a su rol (`catalogos`, `clientes`, `vehiculos`, `ordenes`; tabla `seguridad.RolPermisoPantalla`, script 06). El Administrador ve todo. Una pantalla incluye la lectura de lo que necesita: `ordenes` también permite leer catálogos, clientes y vehículos, y `vehiculos` permite leer catálogos y clientes. El permiso se consulta en la base en cada petición; el menú del frontend se actualiza al volver a iniciar sesión.

## Estado de proceso del carro

```
Pendiente ──► EnProceso ──► Completada
    │             │
    └──► Cancelada ◄──┘
```

- Toda orden nueva empieza en **Pendiente**.
- Solo se permiten los pasos del diagrama. No se puede saltar de Pendiente a Completada, retroceder, repetir el mismo estado ni cambiar una orden ya completada o cancelada; cualquiera de esos intentos devuelve `400`.
- La regla está en `EstadoOrdenIds.PuedeCambiar` (`Domain/Entities/IdsFijos.cs`) y tiene un test en `Tests/Domain.Tests`.
- Los ids de estado (1 a 4) están fijos en el código. Renombrar o agregar estados desde `/api/estados-orden` no cambia el flujo.

## Endpoints

Todos requieren `Authorization: Bearer <token>`, salvo el login y el seguimiento.

### Auth, usuarios y roles
| Método | Ruta | Rol |
|---|---|---|
| POST | `/api/auth/login` | público |
| POST | `/api/auth/registrar` | Administrador |
| GET | `/api/usuarios` | Administrador |
| PUT | `/api/usuarios/{id}/rol` — `{ "rolId": 2 }` | Administrador |
| GET, POST | `/api/roles` | Administrador |
| PUT | `/api/roles/{id}/pantallas` — `{ "pantallas": ["ordenes"] }` | Administrador |

### CRUD (catálogos, clientes, vehículos)
Rutas base: `/api/marcas`, `/api/modelos`, `/api/servicios`, `/api/estados-orden`, `/api/problemas-reportados`, `/api/clientes`, `/api/vehiculos`.

| Método | Ruta | Rol |
|---|---|---|
| GET | `/{base}` y `/{base}/{id}` | según pantalla del rol |
| POST, PUT `/{id}`, DELETE `/{id}` | `/{base}` | Administrador |

### Órdenes de trabajo
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/ordenes-trabajo?vehiculoId=&estadoOrdenId=` | pantalla `ordenes` | Lista con filtros opcionales |
| GET | `/api/ordenes-trabajo/{id}` | pantalla `ordenes` | Orden con detalles y total |
| POST | `/api/ordenes-trabajo` | Administrador | Crea la orden en Pendiente |
| PUT | `/api/ordenes-trabajo/{id}/estado` | pantalla `ordenes` | `{ "estadoOrdenId": 2 }` |
| GET | `/api/ordenes-trabajo/seguimiento/{placa}` | público | Última orden del carro con su estado |

Ejemplo de respuesta de seguimiento:

```json
{ "placa": "M123456", "ordenTrabajoId": 1, "estadoOrdenId": 2, "estado": "EnProceso",
  "fechaIngreso": "2026-12-04T07:31:07", "ultimaActualizacion": "2026-12-04T08:10:00" }
```

### Dashboard
`GET /api/dashboard` (solo Administrador):

```json
{
  "ordenesPorEstado": { "Pendiente": 3, "EnProceso": 2, "Completada": 10, "Cancelada": 1 },
  "ordenesAbiertas": 5,
  "ordenesIngresadasHoy": 2,
  "ingresosDelMes": 15400.00,
  "clientesActivos": 12,
  "vehiculosActivos": 15
}
```

- `ordenesAbiertas` suma las órdenes en Pendiente y en EnProceso.
- `ingresosDelMes` suma el total de las órdenes completadas en el mes en curso.
- "Hoy" y "mes" se calculan en **UTC**, no en la hora local del taller.
