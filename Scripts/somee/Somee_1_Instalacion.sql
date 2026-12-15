-- Instalacion del esquema, password hash, rol mecanico y permisos de pantalla.
-- Generado a partir de: 01_Taller_SQLServer2022_Schemas.sql, 02_AgregarPasswordHash.sql, 03_AgregarRolMecanico.sql, 06_PermisosPantallaRoles.sql (sin separadores GO).
-- Archivo GENERADO: no editar a mano; regenerar con Scripts/somee/generar.ps1.
-- Debe correrse sobre una base nueva.
SET XACT_ABORT ON;

-- ===== 01_Taller_SQLServer2022_Schemas.sql =====
EXEC(N'/*
  SISTEMA DE GESTION DE TALLER - SQL SERVER 2022
  Ejecutar sobre una base ya creada (sqlcmd -d <base>); el script no crea la base ni cambia de base.
  Los esquemas agrupan responsabilidades, NO crean bases de datos separadas.
  No volver a ejecutar sobre una base ya inicializada: es un script de instalacion inicial.
*/
IF DB_NAME() IN (N''master'', N''model'', N''msdb'', N''tempdb'')
BEGIN
    RAISERROR(N''Conéctate a la base de la aplicación (sqlcmd -d <base>) antes de correr este script.'', 16, 1);
    SET NOEXEC ON;
END');

EXEC(N'/* 1. ESQUEMAS */
IF SCHEMA_ID(N''seguridad'') IS NULL EXEC(N''CREATE SCHEMA seguridad'');
IF SCHEMA_ID(N''catalogos'') IS NULL EXEC(N''CREATE SCHEMA catalogos'');
IF SCHEMA_ID(N''clientes'') IS NULL EXEC(N''CREATE SCHEMA clientes'');
IF SCHEMA_ID(N''taller'') IS NULL EXEC(N''CREATE SCHEMA taller'');');

EXEC(N'/* 2. TABLAS BASE. Tres entidades admiten creador NULL para el arranque inicial:
      EstadoExistencia, Rol y Usuario. Se completan al crear el usuario sistema. */
CREATE TABLE catalogos.EstadoExistencia (
    EstadoExistenciaId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_EstadoExistencia PRIMARY KEY,
    Nombre NVARCHAR(50) NOT NULL,
    Descripcion NVARCHAR(250) NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_EstadoExistencia_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT UQ_EstadoExistencia_Nombre UNIQUE (Nombre)
);');

EXEC(N'CREATE TABLE seguridad.Rol (
    RolId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Rol PRIMARY KEY,
    Nombre NVARCHAR(80) NOT NULL,
    Descripcion NVARCHAR(250) NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_Rol_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT UQ_Rol_Nombre UNIQUE (Nombre)
);');

EXEC(N'CREATE TABLE seguridad.Usuario (
    UsuarioId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Usuario PRIMARY KEY,
    RolId INT NOT NULL,
    NombreUsuario NVARCHAR(80) NOT NULL,
    Telefono NVARCHAR(25) NULL,
    EstadoExistenciaId INT NOT NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_Usuario_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NULL, -- permite registrar el usuario inicial del sistema
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT UQ_Usuario_NombreUsuario UNIQUE (NombreUsuario),
    CONSTRAINT FK_Usuario_Rol FOREIGN KEY (RolId) REFERENCES seguridad.Rol(RolId),
    CONSTRAINT FK_Usuario_EstadoExistencia FOREIGN KEY (EstadoExistenciaId)
        REFERENCES catalogos.EstadoExistencia(EstadoExistenciaId)
);');

EXEC(N'/* 3. CATALOGOS */
CREATE TABLE catalogos.Marca (
    MarcaId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Marca PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    PaisOrigen NVARCHAR(100) NULL,
    EstadoExistenciaId INT NOT NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_Marca_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NOT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT UQ_Marca_Nombre UNIQUE (Nombre)
);');

EXEC(N'CREATE TABLE catalogos.Modelo (
    ModeloId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Modelo PRIMARY KEY,
    MarcaId INT NOT NULL,
    Nombre NVARCHAR(100) NOT NULL,
    Descripcion NVARCHAR(250) NULL,
    EstadoExistenciaId INT NOT NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_Modelo_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NOT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT FK_Modelo_Marca FOREIGN KEY (MarcaId) REFERENCES catalogos.Marca(MarcaId),
    CONSTRAINT UQ_Modelo_Marca_Nombre UNIQUE (MarcaId, Nombre),
    CONSTRAINT UQ_Modelo_MarcaId_ModeloId UNIQUE (MarcaId, ModeloId)
);');

EXEC(N'CREATE TABLE catalogos.Servicio (
    ServicioId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Servicio PRIMARY KEY,
    Nombre NVARCHAR(120) NOT NULL,
    Descripcion NVARCHAR(500) NULL,
    PrecioBase DECIMAL(18,2) NOT NULL,
    EstadoExistenciaId INT NOT NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_Servicio_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NOT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT UQ_Servicio_Nombre UNIQUE (Nombre),
    CONSTRAINT CK_Servicio_PrecioBase CHECK (PrecioBase >= 0)
);');

EXEC(N'CREATE TABLE catalogos.EstadoOrden (
    EstadoOrdenId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_EstadoOrden PRIMARY KEY,
    Nombre NVARCHAR(60) NOT NULL,
    Descripcion NVARCHAR(250) NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_EstadoOrden_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NOT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT UQ_EstadoOrden_Nombre UNIQUE (Nombre)
);');

EXEC(N'CREATE TABLE catalogos.ProblemaReportado (
    ProblemaReportadoId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_ProblemaReportado PRIMARY KEY,
    Nombre NVARCHAR(120) NOT NULL,
    Descripcion NVARCHAR(500) NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_ProblemaReportado_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NOT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT UQ_ProblemaReportado_Nombre UNIQUE (Nombre)
);');

EXEC(N'/* 4. CLIENTES Y VEHICULOS */
CREATE TABLE clientes.Cliente (
    ClienteId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Cliente PRIMARY KEY,
    NombreCompleto NVARCHAR(150) NOT NULL,
    Telefono NVARCHAR(25) NULL,
    CorreoElectronico NVARCHAR(254) NULL,
    EstadoExistenciaId INT NOT NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_Cliente_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NOT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL
);');

EXEC(N'CREATE TABLE clientes.Vehiculo (
    VehiculoId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Vehiculo PRIMARY KEY,
    Placa NVARCHAR(20) NOT NULL,
    MarcaId INT NOT NULL,
    ModeloId INT NOT NULL,
    AnioFabricacion SMALLINT NOT NULL,
    ClienteId INT NOT NULL,
    EstadoExistenciaId INT NOT NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_Vehiculo_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NOT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT UQ_Vehiculo_Placa UNIQUE (Placa),
    CONSTRAINT CK_Vehiculo_AnioFabricacion CHECK (AnioFabricacion BETWEEN 1886 AND 2100),
    CONSTRAINT FK_Vehiculo_Cliente FOREIGN KEY (ClienteId) REFERENCES clientes.Cliente(ClienteId),
    CONSTRAINT FK_Vehiculo_Marca FOREIGN KEY (MarcaId) REFERENCES catalogos.Marca(MarcaId),
    CONSTRAINT FK_Vehiculo_Modelo_Marca FOREIGN KEY (MarcaId, ModeloId)
        REFERENCES catalogos.Modelo(MarcaId, ModeloId)
);');

EXEC(N'/* 5. ORDENES Y DETALLES */
CREATE TABLE taller.OrdenTrabajo (
    OrdenTrabajoId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_OrdenTrabajo PRIMARY KEY,
    VehiculoId INT NOT NULL,
    FechaIngreso DATETIME2(0) NOT NULL CONSTRAINT DF_OrdenTrabajo_FechaIngreso DEFAULT SYSUTCDATETIME(),
    ProblemaReportadoId INT NOT NULL,
    EstadoOrdenId INT NOT NULL,
    EstadoExistenciaId INT NOT NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_OrdenTrabajo_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NOT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT FK_OrdenTrabajo_Vehiculo FOREIGN KEY (VehiculoId) REFERENCES clientes.Vehiculo(VehiculoId),
    CONSTRAINT FK_OrdenTrabajo_ProblemaReportado FOREIGN KEY (ProblemaReportadoId)
        REFERENCES catalogos.ProblemaReportado(ProblemaReportadoId),
    CONSTRAINT FK_OrdenTrabajo_EstadoOrden FOREIGN KEY (EstadoOrdenId)
        REFERENCES catalogos.EstadoOrden(EstadoOrdenId)
);');

EXEC(N'CREATE TABLE taller.DetalleOrdenTrabajo (
    DetalleOrdenTrabajoId INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_DetalleOrdenTrabajo PRIMARY KEY,
    OrdenTrabajoId INT NOT NULL,
    ServicioId INT NOT NULL,
    Cantidad DECIMAL(12,2) NOT NULL,
    PrecioUnitarioAplicado DECIMAL(18,2) NOT NULL,
    Subtotal AS (CONVERT(DECIMAL(30,4), Cantidad * PrecioUnitarioAplicado)) PERSISTED,
    EstadoExistenciaId INT NOT NULL,
    FechaCreacion DATETIME2(0) NOT NULL CONSTRAINT DF_DetalleOrdenTrabajo_FechaCreacion DEFAULT SYSUTCDATETIME(),
    CreadoPorUsuarioId INT NOT NULL,
    FechaActualizacion DATETIME2(0) NULL,
    ActualizadoPorUsuarioId INT NULL,
    CONSTRAINT UQ_DetalleOrdenTrabajo_Orden_Servicio UNIQUE (OrdenTrabajoId, ServicioId),
    CONSTRAINT CK_DetalleOrdenTrabajo_Cantidad CHECK (Cantidad > 0),
    CONSTRAINT CK_DetalleOrdenTrabajo_Precio CHECK (PrecioUnitarioAplicado >= 0),
    CONSTRAINT FK_DetalleOrdenTrabajo_OrdenTrabajo FOREIGN KEY (OrdenTrabajoId)
        REFERENCES taller.OrdenTrabajo(OrdenTrabajoId),
    CONSTRAINT FK_DetalleOrdenTrabajo_Servicio FOREIGN KEY (ServicioId)
        REFERENCES catalogos.Servicio(ServicioId)
);');

EXEC(N'/* 6. FK ESTADO DE EXISTENCIA Y AUDITORIA: ambas apuntan a las tablas maestras. */
ALTER TABLE catalogos.Marca ADD CONSTRAINT FK_Marca_EstadoExistencia FOREIGN KEY (EstadoExistenciaId) REFERENCES catalogos.EstadoExistencia(EstadoExistenciaId);
ALTER TABLE catalogos.Modelo ADD CONSTRAINT FK_Modelo_EstadoExistencia FOREIGN KEY (EstadoExistenciaId) REFERENCES catalogos.EstadoExistencia(EstadoExistenciaId);
ALTER TABLE catalogos.Servicio ADD CONSTRAINT FK_Servicio_EstadoExistencia FOREIGN KEY (EstadoExistenciaId) REFERENCES catalogos.EstadoExistencia(EstadoExistenciaId);
ALTER TABLE clientes.Cliente ADD CONSTRAINT FK_Cliente_EstadoExistencia FOREIGN KEY (EstadoExistenciaId) REFERENCES catalogos.EstadoExistencia(EstadoExistenciaId);
ALTER TABLE clientes.Vehiculo ADD CONSTRAINT FK_Vehiculo_EstadoExistencia FOREIGN KEY (EstadoExistenciaId) REFERENCES catalogos.EstadoExistencia(EstadoExistenciaId);
ALTER TABLE taller.OrdenTrabajo ADD CONSTRAINT FK_OrdenTrabajo_EstadoExistencia FOREIGN KEY (EstadoExistenciaId) REFERENCES catalogos.EstadoExistencia(EstadoExistenciaId);
ALTER TABLE taller.DetalleOrdenTrabajo ADD CONSTRAINT FK_DetalleOrdenTrabajo_EstadoExistencia FOREIGN KEY (EstadoExistenciaId) REFERENCES catalogos.EstadoExistencia(EstadoExistenciaId);');

EXEC(N'/* FK individuales de auditoria: incluye las tablas maestras, Rol y Usuario. */
DECLARE @Sql NVARCHAR(MAX) = N'''';
SELECT @Sql = @Sql + N''ALTER TABLE '' + QUOTENAME(s.name) + N''.'' + QUOTENAME(t.name) +
    N'' ADD CONSTRAINT '' + QUOTENAME(N''FK_'' + t.name + N''_CreadoPorUsuario'') +
    N'' FOREIGN KEY (CreadoPorUsuarioId) REFERENCES seguridad.Usuario(UsuarioId);'' + CHAR(10) +
    N''ALTER TABLE '' + QUOTENAME(s.name) + N''.'' + QUOTENAME(t.name) +
    N'' ADD CONSTRAINT '' + QUOTENAME(N''FK_'' + t.name + N''_ActualizadoPorUsuario'') +
    N'' FOREIGN KEY (ActualizadoPorUsuarioId) REFERENCES seguridad.Usuario(UsuarioId);'' + CHAR(10)
FROM sys.tables t
INNER JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE s.name IN (N''seguridad'', N''catalogos'', N''clientes'', N''taller'')
  AND EXISTS (SELECT 1 FROM sys.columns c WHERE c.object_id = t.object_id AND c.name = N''CreadoPorUsuarioId'')
  AND EXISTS (SELECT 1 FROM sys.columns c WHERE c.object_id = t.object_id AND c.name = N''ActualizadoPorUsuarioId'');
EXEC sys.sp_executesql @Sql;');

EXEC(N'/* 7. INDICES PARA FK Y CONSULTAS HABITUALES */
CREATE INDEX IX_Usuario_RolId ON seguridad.Usuario(RolId);
CREATE INDEX IX_Usuario_EstadoExistenciaId ON seguridad.Usuario(EstadoExistenciaId);
CREATE INDEX IX_Modelo_MarcaId ON catalogos.Modelo(MarcaId);
CREATE INDEX IX_Cliente_EstadoExistenciaId ON clientes.Cliente(EstadoExistenciaId);
CREATE INDEX IX_Vehiculo_ClienteId ON clientes.Vehiculo(ClienteId);
CREATE INDEX IX_OrdenTrabajo_Vehiculo_FechaIngreso ON taller.OrdenTrabajo(VehiculoId, FechaIngreso DESC);
CREATE INDEX IX_OrdenTrabajo_EstadoOrdenId ON taller.OrdenTrabajo(EstadoOrdenId);
CREATE INDEX IX_DetalleOrdenTrabajo_ServicioId ON taller.DetalleOrdenTrabajo(ServicioId);');

EXEC(N'/* 8. DATOS MINIMOS DE ARRANQUE.
   El usuario ''sistema'' es solamente un actor de auditoria: no tiene password,
   hash ni login habilitado por este script. La autenticacion va en otra capa. */
SET XACT_ABORT ON;
BEGIN TRANSACTION;
DECLARE @ActivoId INT, @RolAdministradorId INT, @UsuarioSistemaId INT;
INSERT INTO catalogos.EstadoExistencia (Nombre, Descripcion)
VALUES (N''Activo'', N''Registro disponible para su uso'');
SET @ActivoId = CONVERT(INT, SCOPE_IDENTITY());
INSERT INTO catalogos.EstadoExistencia (Nombre, Descripcion)
VALUES (N''Inactivo'', N''Registro desactivado de forma logica'');
INSERT INTO seguridad.Rol (Nombre, Descripcion)
VALUES (N''Administrador'', N''Rol administrativo del sistema'');
SET @RolAdministradorId = CONVERT(INT, SCOPE_IDENTITY());
INSERT INTO seguridad.Usuario (RolId, NombreUsuario, EstadoExistenciaId)
VALUES (@RolAdministradorId, N''sistema'', @ActivoId);
SET @UsuarioSistemaId = CONVERT(INT, SCOPE_IDENTITY());
UPDATE catalogos.EstadoExistencia SET CreadoPorUsuarioId = @UsuarioSistemaId WHERE CreadoPorUsuarioId IS NULL;
UPDATE seguridad.Rol SET CreadoPorUsuarioId = @UsuarioSistemaId WHERE CreadoPorUsuarioId IS NULL;
UPDATE seguridad.Usuario SET CreadoPorUsuarioId = @UsuarioSistemaId WHERE UsuarioId = @UsuarioSistemaId;
INSERT INTO catalogos.EstadoOrden (Nombre, Descripcion, CreadoPorUsuarioId)
VALUES (N''Pendiente'', N''Orden en cola'', @UsuarioSistemaId),
       (N''EnProceso'', N''Orden en ejecución'', @UsuarioSistemaId),
       (N''Completada'', N''Trabajo terminado'', @UsuarioSistemaId),
       (N''Cancelada'', N''Orden cancelada'', @UsuarioSistemaId);
COMMIT TRANSACTION;');

EXEC(N'/* 9. VISTA DE TOTALES: evita almacenar un total desactualizado.
      Se incluye solo el detalle Activo y la existencia Activo se resuelve por nombre. */
CREATE VIEW taller.vw_TotalOrdenTrabajo
AS
SELECT o.OrdenTrabajoId,
       COALESCE(SUM(CASE WHEN ee.Nombre = N''Activo'' THEN d.Subtotal ELSE 0 END), 0) AS Total
FROM taller.OrdenTrabajo AS o
LEFT JOIN taller.DetalleOrdenTrabajo AS d ON d.OrdenTrabajoId = o.OrdenTrabajoId
LEFT JOIN catalogos.EstadoExistencia AS ee ON ee.EstadoExistenciaId = d.EstadoExistenciaId
GROUP BY o.OrdenTrabajoId;');

EXEC(N'/* Verificacion basica */
SELECT s.name AS Esquema, t.name AS Tabla
FROM sys.tables AS t JOIN sys.schemas AS s ON s.schema_id = t.schema_id
WHERE s.name IN (N''seguridad'', N''catalogos'', N''clientes'', N''taller'')
ORDER BY s.name, t.name;');

-- ===== 02_AgregarPasswordHash.sql =====
EXEC(N'/* Ejecutar UNA vez sobre la base de la aplicación, después de Taller_SQLServer2022_Schemas.sql.
   La API necesita esta columna para autenticar usuarios (login con JWT). */
IF COL_LENGTH(N''seguridad.Usuario'', N''PasswordHash'') IS NULL
    ALTER TABLE seguridad.Usuario ADD PasswordHash NVARCHAR(500) NULL;');

-- ===== 03_AgregarRolMecanico.sql =====
EXEC(N'/* Ejecutar UNA vez sobre la base de la aplicación, después del script 02. Agrega el rol Mecanico (idempotente). */
IF NOT EXISTS (SELECT 1 FROM seguridad.Rol WHERE Nombre = N''Mecanico'')
    INSERT INTO seguridad.Rol (Nombre, Descripcion, CreadoPorUsuarioId)
    VALUES (N''Mecanico'', N''Atiende las órdenes y avanza su estado'', (SELECT UsuarioId FROM seguridad.Usuario WHERE NombreUsuario = N''sistema''));');

-- ===== 06_PermisosPantallaRoles.sql =====
EXEC(N'-- Ejecutar después de 03_AgregarRolMecanico.sql. Migra permisos a nivel de rol.

DECLARE @RolMecanicoId INT =
    (SELECT RolId FROM seguridad.Rol WHERE Nombre = N''Mecanico'');

IF @RolMecanicoId IS NULL
    THROW 50001, ''No existe el rol Mecanico. Ejecute primero 03_AgregarRolMecanico.sql.'', 1;

DECLARE @CrearTabla BIT = 0;
IF OBJECT_ID(N''seguridad.RolPermisoPantalla'', N''U'') IS NULL
BEGIN
    CREATE TABLE seguridad.RolPermisoPantalla
    (
        RolId INT NOT NULL,
        Pantalla NVARCHAR(40) NOT NULL,
        CONSTRAINT PK_RolPermisoPantalla PRIMARY KEY (RolId, Pantalla),
        CONSTRAINT FK_RolPermisoPantalla_Rol
            FOREIGN KEY (RolId) REFERENCES seguridad.Rol (RolId)
    );
    SET @CrearTabla = 1;
END;

-- Solo inicializa el rol al crear la tabla; volver a ejecutar el script no revierte cambios del administrador.
IF @CrearTabla = 1
BEGIN
    INSERT INTO seguridad.RolPermisoPantalla (RolId, Pantalla)
    VALUES (@RolMecanicoId, N''catalogos''),
           (@RolMecanicoId, N''clientes''),
           (@RolMecanicoId, N''vehiculos''),
           (@RolMecanicoId, N''ordenes'');
END;');

EXEC(N'-- Si ya se ejecutó el script anterior, conserva exactamente cada conjunto de permisos
-- creando roles migrados cuando los permisos personales no coincidan con el rol actual.
IF OBJECT_ID(N''seguridad.UsuarioPermisoPantalla'', N''U'') IS NOT NULL
BEGIN
    CREATE TABLE #PermisosAnteriores
    (
        UsuarioId INT NOT NULL,
        RolId INT NOT NULL,
        NombreRol NVARCHAR(80) NOT NULL,
        Pantallas NVARCHAR(MAX) NOT NULL
    );

    EXEC sys.sp_executesql N''
        INSERT INTO #PermisosAnteriores (UsuarioId, RolId, NombreRol, Pantallas)
        SELECT u.UsuarioId, u.RolId, r.Nombre,
            COALESCE((
                SELECT STRING_AGG(CONVERT(NVARCHAR(MAX), up.Pantalla), N'''','''')
                    WITHIN GROUP (ORDER BY up.Pantalla)
                FROM seguridad.UsuarioPermisoPantalla AS up
                WHERE up.UsuarioId = u.UsuarioId
            ), N'''''''')
        FROM seguridad.Usuario AS u
        INNER JOIN seguridad.Rol AS r ON r.RolId = u.RolId
        WHERE r.Nombre <> N''''Administrador''''
          AND u.NombreUsuario <> N''''sistema'''';'';

    DECLARE @RolAnteriorId INT;
    DECLARE @NombreRolAnterior NVARCHAR(80);
    DECLARE @PantallasAnteriores NVARCHAR(MAX);
    DECLARE @PermisosActuales NVARCHAR(MAX);
    DECLARE @NombreMigrado NVARCHAR(80);
    DECLARE @RolMigradoId INT;

    DECLARE permisos_cursor CURSOR LOCAL FAST_FORWARD FOR
        SELECT DISTINCT RolId, NombreRol, Pantallas
        FROM #PermisosAnteriores;

    OPEN permisos_cursor;
    FETCH NEXT FROM permisos_cursor INTO @RolAnteriorId, @NombreRolAnterior, @PantallasAnteriores;

    WHILE @@FETCH_STATUS = 0
    BEGIN
        SET @PermisosActuales = N'''';
        SELECT @PermisosActuales = COALESCE(
            STRING_AGG(CONVERT(NVARCHAR(MAX), Pantalla), N'','') WITHIN GROUP (ORDER BY Pantalla),
            N'''')
        FROM seguridad.RolPermisoPantalla
        WHERE RolId = @RolAnteriorId;

        IF @PermisosActuales <> @PantallasAnteriores
        BEGIN
            SET @NombreMigrado = LEFT(@NombreRolAnterior, 58) + N'' - '' +
                CONVERT(VARCHAR(16), HASHBYTES(''SHA2_256'', @PantallasAnteriores), 2);

            SELECT @RolMigradoId = RolId
            FROM seguridad.Rol
            WHERE Nombre = @NombreMigrado;

            IF @RolMigradoId IS NULL
            BEGIN
                INSERT INTO seguridad.Rol (Nombre, Descripcion)
                VALUES (@NombreMigrado, N''Rol migrado conservando permisos previos por usuario'');
                SET @RolMigradoId = CONVERT(INT, SCOPE_IDENTITY());

                INSERT INTO seguridad.RolPermisoPantalla (RolId, Pantalla)
                SELECT @RolMigradoId, value
                FROM STRING_SPLIT(@PantallasAnteriores, N'','')
                WHERE value <> N'''';
            END;

            UPDATE u
            SET RolId = @RolMigradoId
            FROM seguridad.Usuario AS u
            INNER JOIN #PermisosAnteriores AS p ON p.UsuarioId = u.UsuarioId
            WHERE p.RolId = @RolAnteriorId
              AND p.Pantallas = @PantallasAnteriores;
        END;

        SET @RolMigradoId = NULL;
        FETCH NEXT FROM permisos_cursor INTO @RolAnteriorId, @NombreRolAnterior, @PantallasAnteriores;
    END;

    CLOSE permisos_cursor;
    DEALLOCATE permisos_cursor;

    EXEC sys.sp_rename N''seguridad.UsuarioPermisoPantalla'', N''UsuarioPermisoPantalla_Legacy'';
END;');

