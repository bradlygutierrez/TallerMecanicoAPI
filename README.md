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

## Roles

| Acción | Administrador | Mecanico |
|---|:-:|:-:|
| Consultar catálogos, clientes, vehículos y órdenes | ✔ | ✔ |
| Crear, editar o eliminar catálogos, clientes y vehículos | ✔ | ✘ |
| Crear órdenes de trabajo | ✔ | ✘ |
| Cambiar el estado de una orden | ✔ | ✔ |
| Seguimiento del carro por placa | ✔ | ✔ |
| Dashboard | ✔ | ✘ |
| Registrar usuarios | ✔ | ✘ |

El rol viaja en el claim `role` del JWT. Sin token la API responde `401`; con un rol sin permiso, `403`. Para registrar un mecánico, usa `POST /api/auth/registrar` con el `rolId` de Mecanico (es `2` en una base nueva).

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

Todos requieren `Authorization: Bearer <token>`, salvo el login.

### Auth
| Método | Ruta | Rol |
|---|---|---|
| POST | `/api/auth/login` | público |
| POST | `/api/auth/registrar` | Administrador |

### CRUD (catálogos, clientes, vehículos)
Rutas base: `/api/marcas`, `/api/modelos`, `/api/servicios`, `/api/estados-orden`, `/api/problemas-reportados`, `/api/clientes`, `/api/vehiculos`.

| Método | Ruta | Rol |
|---|---|---|
| GET | `/{base}` y `/{base}/{id}` | cualquiera autenticado |
| POST, PUT `/{id}`, DELETE `/{id}` | `/{base}` | Administrador |

### Órdenes de trabajo
| Método | Ruta | Rol | Descripción |
|---|---|---|---|
| GET | `/api/ordenes-trabajo?vehiculoId=&estadoOrdenId=` | autenticado | Lista con filtros opcionales |
| GET | `/api/ordenes-trabajo/{id}` | autenticado | Orden con detalles y total |
| POST | `/api/ordenes-trabajo` | Administrador | Crea la orden en Pendiente |
| PUT | `/api/ordenes-trabajo/{id}/estado` | autenticado | `{ "estadoOrdenId": 2 }` |
| GET | `/api/ordenes-trabajo/seguimiento/{placa}` | autenticado | Última orden del carro con su estado |

Ejemplo de respuesta de seguimiento:

```json
{ "placa": "M123456", "ordenTrabajoId": 1, "estadoOrdenId": 2, "estado": "EnProceso",
  "fechaIngreso": "2026-12-04T07:31:07", "ultimaActualizacion": "2026-12-04T08:10:00", "total": 1000.00 }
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
