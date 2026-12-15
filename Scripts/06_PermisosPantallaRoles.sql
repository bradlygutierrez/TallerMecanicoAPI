-- Ejecutar después de 03_AgregarRolMecanico.sql. Migra permisos a nivel de rol.
USE TallerMecanicoDB;
GO

DECLARE @RolMecanicoId INT =
    (SELECT RolId FROM seguridad.Rol WHERE Nombre = N'Mecanico');

IF @RolMecanicoId IS NULL
    THROW 50001, 'No existe el rol Mecanico. Ejecute primero 03_AgregarRolMecanico.sql.', 1;

DECLARE @CrearTabla BIT = 0;
IF OBJECT_ID(N'seguridad.RolPermisoPantalla', N'U') IS NULL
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
    VALUES (@RolMecanicoId, N'catalogos'),
           (@RolMecanicoId, N'clientes'),
           (@RolMecanicoId, N'vehiculos'),
           (@RolMecanicoId, N'ordenes');
END;
GO

-- Si ya se ejecutó el script anterior, conserva exactamente cada conjunto de permisos
-- creando roles migrados cuando los permisos personales no coincidan con el rol actual.
IF OBJECT_ID(N'seguridad.UsuarioPermisoPantalla', N'U') IS NOT NULL
BEGIN
    CREATE TABLE #PermisosAnteriores
    (
        UsuarioId INT NOT NULL,
        RolId INT NOT NULL,
        NombreRol NVARCHAR(80) NOT NULL,
        Pantallas NVARCHAR(MAX) NOT NULL
    );

    EXEC sys.sp_executesql N'
        INSERT INTO #PermisosAnteriores (UsuarioId, RolId, NombreRol, Pantallas)
        SELECT u.UsuarioId, u.RolId, r.Nombre,
            COALESCE((
                SELECT STRING_AGG(CONVERT(NVARCHAR(MAX), up.Pantalla), N'','')
                    WITHIN GROUP (ORDER BY up.Pantalla)
                FROM seguridad.UsuarioPermisoPantalla AS up
                WHERE up.UsuarioId = u.UsuarioId
            ), N'''')
        FROM seguridad.Usuario AS u
        INNER JOIN seguridad.Rol AS r ON r.RolId = u.RolId
        WHERE r.Nombre <> N''Administrador''
          AND u.NombreUsuario <> N''sistema'';';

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
        SET @PermisosActuales = N'';
        SELECT @PermisosActuales = COALESCE(
            STRING_AGG(CONVERT(NVARCHAR(MAX), Pantalla), N',') WITHIN GROUP (ORDER BY Pantalla),
            N'')
        FROM seguridad.RolPermisoPantalla
        WHERE RolId = @RolAnteriorId;

        IF @PermisosActuales <> @PantallasAnteriores
        BEGIN
            SET @NombreMigrado = LEFT(@NombreRolAnterior, 58) + N' - ' +
                CONVERT(VARCHAR(16), HASHBYTES('SHA2_256', @PantallasAnteriores), 2);

            SELECT @RolMigradoId = RolId
            FROM seguridad.Rol
            WHERE Nombre = @NombreMigrado;

            IF @RolMigradoId IS NULL
            BEGIN
                INSERT INTO seguridad.Rol (Nombre, Descripcion)
                VALUES (@NombreMigrado, N'Rol migrado conservando permisos previos por usuario');
                SET @RolMigradoId = CONVERT(INT, SCOPE_IDENTITY());

                INSERT INTO seguridad.RolPermisoPantalla (RolId, Pantalla)
                SELECT @RolMigradoId, value
                FROM STRING_SPLIT(@PantallasAnteriores, N',')
                WHERE value <> N'';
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

    EXEC sys.sp_rename N'seguridad.UsuarioPermisoPantalla', N'UsuarioPermisoPantalla_Legacy';
END;
GO
