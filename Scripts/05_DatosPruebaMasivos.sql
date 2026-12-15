/*
  DATOS FICTICIOS MASIVOS PARA PRUEBAS
  Ejecutar en TallerMecanicoDB después de 01_Taller_SQLServer2022_Schemas.sql.
  Crea 120 clientes, 180 vehículos, 180 órdenes y hasta 540 detalles, además
  de marcas, modelos, servicios y problemas de soporte.
  Es seguro volver a ejecutarlo: omite los registros de demostración existentes.
  No inserta ni modifica usuarios; usa el usuario "sistema" existente solo para auditoría.
*/
USE TallerMecanicoDB;
GO

SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE
    @UsuarioSistemaId INT,
    @ActivoId INT,
    @PendienteId INT,
    @EnProcesoId INT,
    @CompletadaId INT,
    @CanceladaId INT,
    @FechaBase DATETIME2(0) = SYSUTCDATETIME();

DECLARE @Marcas TABLE (
    Posicion INT PRIMARY KEY,
    Nombre NVARCHAR(100) NOT NULL,
    PaisOrigen NVARCHAR(100) NOT NULL
);
INSERT INTO @Marcas (Posicion, Nombre, PaisOrigen) VALUES
    (1, N'Flota Toyota', N'Japon'),
    (2, N'Flota Nissan', N'Japon'),
    (3, N'Flota Hyundai', N'Corea del Sur'),
    (4, N'Flota Kia', N'Corea del Sur'),
    (5, N'Flota Chevrolet', N'Estados Unidos'),
    (6, N'Flota Ford', N'Estados Unidos'),
    (7, N'Flota Mazda', N'Japon'),
    (8, N'Flota Mitsubishi', N'Japon'),
    (9, N'Flota Suzuki', N'Japon'),
    (10, N'Flota Volkswagen', N'Alemania');

DECLARE @Modelos TABLE (
    Posicion INT PRIMARY KEY,
    PosicionMarca INT NOT NULL,
    Nombre NVARCHAR(100) NOT NULL
);
INSERT INTO @Modelos (Posicion, PosicionMarca, Nombre) VALUES
    (1, 1, N'Corolla'), (2, 1, N'RAV4'), (3, 1, N'Hilux'),
    (4, 2, N'Versa'), (5, 2, N'Kicks'), (6, 2, N'Frontier'),
    (7, 3, N'Accent'), (8, 3, N'Tucson'), (9, 3, N'H-100'),
    (10, 4, N'Rio'), (11, 4, N'Sportage'), (12, 4, N'K2700'),
    (13, 5, N'Spark'), (14, 5, N'Tracker'), (15, 5, N'Colorado'),
    (16, 6, N'Ranger'), (17, 6, N'Escape'), (18, 6, N'EcoSport'),
    (19, 7, N'Mazda 2'), (20, 7, N'CX-5'), (21, 7, N'BT-50'),
    (22, 8, N'Lancer'), (23, 8, N'Outlander'), (24, 8, N'L200'),
    (25, 9, N'Swift'), (26, 9, N'Vitara'), (27, 9, N'Carry'),
    (28, 10, N'Polo'), (29, 10, N'Tiguan'), (30, 10, N'Amarok');

DECLARE @Servicios TABLE (
    Posicion INT PRIMARY KEY,
    Nombre NVARCHAR(120) NOT NULL,
    Descripcion NVARCHAR(500) NOT NULL,
    PrecioBase DECIMAL(18,2) NOT NULL
);
INSERT INTO @Servicios (Posicion, Nombre, Descripcion, PrecioBase) VALUES
    (1, N'Flota - Cambio de aceite', N'Mantenimiento de aceite y lubricantes', 850.00),
    (2, N'Flota - Revision de frenos', N'Revision y ajuste del sistema de frenos', 1200.00),
    (3, N'Flota - Diagnostico general', N'Diagnostico general del vehiculo', 500.00),
    (4, N'Flota - Alineacion', N'Alineacion de direccion y suspension', 950.00),
    (5, N'Flota - Balanceo', N'Balanceo de ruedas', 700.00),
    (6, N'Flota - Cambio de bateria', N'Revision e instalacion de bateria', 450.00),
    (7, N'Flota - Servicio de transmision', N'Inspeccion y mantenimiento de transmision', 1800.00),
    (8, N'Flota - Revision de suspension', N'Inspeccion de componentes de suspension', 1100.00),
    (9, N'Flota - Cambio de filtros', N'Reemplazo de filtros de aire y combustible', 600.00),
    (10, N'Flota - Reparacion electrica', N'Diagnostico y reparacion electrica', 1350.00),
    (11, N'Flota - Limpieza de inyectores', N'Limpieza del sistema de inyeccion', 1450.00),
    (12, N'Flota - Revision de enfriamiento', N'Inspeccion del sistema de enfriamiento', 800.00),
    (13, N'Flota - Cambio de bujias', N'Reemplazo de bujias', 550.00),
    (14, N'Flota - Servicio de embrague', N'Inspeccion del sistema de embrague', 2200.00),
    (15, N'Flota - Reparacion de escape', N'Inspeccion y reparacion del escape', 1250.00),
    (16, N'Flota - Cambio de amortiguadores', N'Reemplazo de amortiguadores', 2800.00),
    (17, N'Flota - Revision de aire acondicionado', N'Diagnostico del aire acondicionado', 1000.00),
    (18, N'Flota - Servicio de direccion', N'Inspeccion de direccion hidraulica', 1600.00),
    (19, N'Flota - Revision pre-viaje', N'Inspeccion preventiva para viaje', 650.00),
    (20, N'Flota - Lavado de motor', N'Limpieza externa del compartimento del motor', 400.00);

DECLARE @Problemas TABLE (
    Posicion INT PRIMARY KEY,
    Nombre NVARCHAR(120) NOT NULL,
    Descripcion NVARCHAR(500) NOT NULL
);
INSERT INTO @Problemas (Posicion, Nombre, Descripcion) VALUES
    (1, N'Flota - Mantenimiento preventivo', N'Mantenimiento periodico programado'),
    (2, N'Flota - Ruido al frenar', N'Ruido reportado al aplicar los frenos'),
    (3, N'Flota - Vibracion al conducir', N'Vibracion reportada durante la marcha'),
    (4, N'Flota - Dificultad de encendido', N'El vehiculo presenta problemas para encender'),
    (5, N'Flota - Testigo de motor encendido', N'Indicador de motor encendido en el tablero'),
    (6, N'Flota - Perdida de potencia', N'Disminucion de potencia reportada'),
    (7, N'Flota - Consumo elevado', N'Consumo de combustible por encima de lo habitual'),
    (8, N'Flota - Fuga de fluidos', N'Presencia de fuga debajo del vehiculo'),
    (9, N'Flota - Aire acondicionado deficiente', N'Enfriamiento insuficiente en cabina'),
    (10, N'Flota - Direccion dura', N'Dificultad al girar el volante'),
    (11, N'Flota - Sobrecalentamiento', N'Temperatura del motor por encima del rango normal'),
    (12, N'Flota - Revision general', N'Solicitud de revision general del vehiculo');

DECLARE @Nombres TABLE (Posicion INT PRIMARY KEY, Nombre NVARCHAR(40) NOT NULL);
INSERT INTO @Nombres (Posicion, Nombre) VALUES
    (1, N'Ana'), (2, N'Carlos'), (3, N'Maria'), (4, N'Jose'), (5, N'Lucia'),
    (6, N'Diego'), (7, N'Sofia'), (8, N'Miguel'), (9, N'Valeria'), (10, N'Andres'),
    (11, N'Camila'), (12, N'Daniel'), (13, N'Elena'), (14, N'Javier'), (15, N'Gabriela'),
    (16, N'Fernando'), (17, N'Paula'), (18, N'Ricardo'), (19, N'Natalia'), (20, N'Manuel');

DECLARE @Apellidos TABLE (Posicion INT PRIMARY KEY, Apellido NVARCHAR(40) NOT NULL);
INSERT INTO @Apellidos (Posicion, Apellido) VALUES
    (1, N'Garcia'), (2, N'Lopez'), (3, N'Martinez'), (4, N'Rodriguez'), (5, N'Hernandez'),
    (6, N'Gonzalez'), (7, N'Perez'), (8, N'Sanchez'), (9, N'Ramirez'), (10, N'Torres'),
    (11, N'Flores'), (12, N'Rivera'), (13, N'Gomez'), (14, N'Diaz'), (15, N'Castro'),
    (16, N'Morales'), (17, N'Vargas'), (18, N'Ruiz'), (19, N'Jimenez'), (20, N'Rojas');

DECLARE @MarcaIds TABLE (Posicion INT PRIMARY KEY, MarcaId INT NOT NULL);
DECLARE @ModeloIds TABLE (Posicion INT PRIMARY KEY, MarcaId INT NOT NULL, ModeloId INT NOT NULL);
DECLARE @ServicioIds TABLE (Posicion INT PRIMARY KEY, ServicioId INT NOT NULL, PrecioBase DECIMAL(18,2) NOT NULL);
DECLARE @ProblemaIds TABLE (Posicion INT PRIMARY KEY, ProblemaReportadoId INT NOT NULL);
DECLARE @ClientesSeed TABLE (Numero INT PRIMARY KEY, ClienteId INT NOT NULL);
DECLARE @VehiculosSeed TABLE (
    Numero INT PRIMARY KEY,
    Placa NVARCHAR(20) NOT NULL UNIQUE,
    MarcaId INT NOT NULL,
    ModeloId INT NOT NULL,
    AnioFabricacion SMALLINT NOT NULL,
    ClienteId INT NOT NULL,
    VehiculoId INT NULL
);
DECLARE @OrdenesSeed TABLE (
    Numero INT PRIMARY KEY,
    VehiculoId INT NOT NULL,
    ProblemaReportadoId INT NOT NULL,
    EstadoOrdenId INT NOT NULL,
    FechaIngreso DATETIME2(0) NOT NULL,
    OrdenTrabajoId INT NULL
);

BEGIN TRY
    BEGIN TRANSACTION;

    SELECT @UsuarioSistemaId = UsuarioId
    FROM seguridad.Usuario
    WHERE NombreUsuario = N'sistema';
    SELECT @ActivoId = EstadoExistenciaId
    FROM catalogos.EstadoExistencia
    WHERE Nombre = N'Activo';
    SELECT @PendienteId = EstadoOrdenId FROM catalogos.EstadoOrden WHERE Nombre = N'Pendiente';
    SELECT @EnProcesoId = EstadoOrdenId FROM catalogos.EstadoOrden WHERE Nombre = N'EnProceso';
    SELECT @CompletadaId = EstadoOrdenId FROM catalogos.EstadoOrden WHERE Nombre = N'Completada';
    SELECT @CanceladaId = EstadoOrdenId FROM catalogos.EstadoOrden WHERE Nombre = N'Cancelada';

    IF @UsuarioSistemaId IS NULL
        THROW 50101, 'No existe el usuario de auditoria sistema. Ejecuta primero el script de instalacion inicial.', 1;
    IF @ActivoId IS NULL OR @PendienteId IS NULL OR @EnProcesoId IS NULL
        OR @CompletadaId IS NULL OR @CanceladaId IS NULL
        THROW 50102, 'Faltan estados base. Ejecuta primero el script de instalacion inicial.', 1;

    INSERT INTO catalogos.Marca (Nombre, PaisOrigen, EstadoExistenciaId, CreadoPorUsuarioId)
    SELECT m.Nombre, m.PaisOrigen, @ActivoId, @UsuarioSistemaId
    FROM @Marcas AS m
    WHERE NOT EXISTS (SELECT 1 FROM catalogos.Marca AS existente WHERE existente.Nombre = m.Nombre);

    INSERT INTO @MarcaIds (Posicion, MarcaId)
    SELECT m.Posicion, marca.MarcaId
    FROM @Marcas AS m
    JOIN catalogos.Marca AS marca ON marca.Nombre = m.Nombre;

    INSERT INTO catalogos.Modelo (MarcaId, Nombre, Descripcion, EstadoExistenciaId, CreadoPorUsuarioId)
    SELECT marca.MarcaId, modelo.Nombre, N'Modelo ficticio para datos de prueba', @ActivoId, @UsuarioSistemaId
    FROM @Modelos AS modelo
    JOIN @MarcaIds AS marca ON marca.Posicion = modelo.PosicionMarca
    WHERE NOT EXISTS (
        SELECT 1
        FROM catalogos.Modelo AS existente
        WHERE existente.MarcaId = marca.MarcaId AND existente.Nombre = modelo.Nombre
    );

    INSERT INTO @ModeloIds (Posicion, MarcaId, ModeloId)
    SELECT modelo.Posicion, marca.MarcaId, existente.ModeloId
    FROM @Modelos AS modelo
    JOIN @MarcaIds AS marca ON marca.Posicion = modelo.PosicionMarca
    JOIN catalogos.Modelo AS existente ON existente.MarcaId = marca.MarcaId AND existente.Nombre = modelo.Nombre;

    INSERT INTO catalogos.Servicio (Nombre, Descripcion, PrecioBase, EstadoExistenciaId, CreadoPorUsuarioId)
    SELECT servicio.Nombre, servicio.Descripcion, servicio.PrecioBase, @ActivoId, @UsuarioSistemaId
    FROM @Servicios AS servicio
    WHERE NOT EXISTS (SELECT 1 FROM catalogos.Servicio AS existente WHERE existente.Nombre = servicio.Nombre);

    INSERT INTO @ServicioIds (Posicion, ServicioId, PrecioBase)
    SELECT servicio.Posicion, existente.ServicioId, servicio.PrecioBase
    FROM @Servicios AS servicio
    JOIN catalogos.Servicio AS existente ON existente.Nombre = servicio.Nombre;

    INSERT INTO catalogos.ProblemaReportado (Nombre, Descripcion, CreadoPorUsuarioId)
    SELECT problema.Nombre, problema.Descripcion, @UsuarioSistemaId
    FROM @Problemas AS problema
    WHERE NOT EXISTS (SELECT 1 FROM catalogos.ProblemaReportado AS existente WHERE existente.Nombre = problema.Nombre);

    INSERT INTO @ProblemaIds (Posicion, ProblemaReportadoId)
    SELECT problema.Posicion, existente.ProblemaReportadoId
    FROM @Problemas AS problema
    JOIN catalogos.ProblemaReportado AS existente ON existente.Nombre = problema.Nombre;

    ;WITH Numeros AS (
        SELECT 1 AS Numero
        UNION ALL
        SELECT Numero + 1 FROM Numeros WHERE Numero < 120
    )
    INSERT INTO clientes.Cliente (NombreCompleto, Telefono, CorreoElectronico, EstadoExistenciaId, CreadoPorUsuarioId)
    SELECT CONCAT(nombre.Nombre, N' ', apellido.Apellido),
           CONCAT(N'+505 8000 ', RIGHT(N'0000' + CONVERT(NVARCHAR(4), n.Numero), 4)),
           CONCAT(N'flota.cliente.', RIGHT(N'0000' + CONVERT(NVARCHAR(4), n.Numero), 4), N'@example.test'),
           @ActivoId, @UsuarioSistemaId
    FROM Numeros AS n
    JOIN @Nombres AS nombre ON nombre.Posicion = ((n.Numero - 1) % 20) + 1
    JOIN @Apellidos AS apellido ON apellido.Posicion = (((n.Numero - 1) / 20) % 20) + 1
    WHERE NOT EXISTS (
        SELECT 1
        FROM clientes.Cliente AS existente
        WHERE existente.CorreoElectronico =
            CONCAT(N'flota.cliente.', RIGHT(N'0000' + CONVERT(NVARCHAR(4), n.Numero), 4), N'@example.test')
    )
    OPTION (MAXRECURSION 0);

    ;WITH Numeros AS (
        SELECT 1 AS Numero
        UNION ALL
        SELECT Numero + 1 FROM Numeros WHERE Numero < 120
    )
    INSERT INTO @ClientesSeed (Numero, ClienteId)
    SELECT n.Numero, cliente.ClienteId
    FROM Numeros AS n
    JOIN clientes.Cliente AS cliente
        ON cliente.CorreoElectronico =
            CONCAT(N'flota.cliente.', RIGHT(N'0000' + CONVERT(NVARCHAR(4), n.Numero), 4), N'@example.test')
    OPTION (MAXRECURSION 0);

    ;WITH Numeros AS (
        SELECT 1 AS Numero
        UNION ALL
        SELECT Numero + 1 FROM Numeros WHERE Numero < 180
    )
    INSERT INTO @VehiculosSeed (Numero, Placa, MarcaId, ModeloId, AnioFabricacion, ClienteId)
    SELECT n.Numero,
           CONCAT(N'FLO-', RIGHT(N'000000' + CONVERT(NVARCHAR(6), n.Numero), 6)),
           modelo.MarcaId,
           modelo.ModeloId,
           CONVERT(SMALLINT, 2005 + (n.Numero % 21)),
           cliente.ClienteId
    FROM Numeros AS n
    JOIN @ModeloIds AS modelo
        ON modelo.Posicion = (((n.Numero - 1) % 10) * 3) + (((n.Numero - 1) / 10) % 3) + 1
    JOIN @ClientesSeed AS cliente ON cliente.Numero = ((n.Numero - 1) % 120) + 1
    OPTION (MAXRECURSION 0);

    IF EXISTS (
        SELECT 1
        FROM @VehiculosSeed AS semilla
        JOIN clientes.Vehiculo AS existente ON existente.Placa = semilla.Placa
        WHERE existente.MarcaId <> semilla.MarcaId
           OR existente.ModeloId <> semilla.ModeloId
           OR existente.ClienteId <> semilla.ClienteId
    )
        THROW 50103, 'Una placa FLO de la semilla ya existe con datos diferentes.', 1;

    INSERT INTO clientes.Vehiculo (Placa, MarcaId, ModeloId, AnioFabricacion, ClienteId, EstadoExistenciaId, CreadoPorUsuarioId)
    SELECT semilla.Placa, semilla.MarcaId, semilla.ModeloId, semilla.AnioFabricacion,
           semilla.ClienteId, @ActivoId, @UsuarioSistemaId
    FROM @VehiculosSeed AS semilla
    WHERE NOT EXISTS (SELECT 1 FROM clientes.Vehiculo AS existente WHERE existente.Placa = semilla.Placa);

    UPDATE semilla
    SET VehiculoId = existente.VehiculoId
    FROM @VehiculosSeed AS semilla
    JOIN clientes.Vehiculo AS existente ON existente.Placa = semilla.Placa;

    INSERT INTO @OrdenesSeed (Numero, VehiculoId, ProblemaReportadoId, EstadoOrdenId, FechaIngreso)
    SELECT vehiculo.Numero,
           vehiculo.VehiculoId,
           problema.ProblemaReportadoId,
           CASE
               WHEN vehiculo.Numero % 17 = 0 THEN @CanceladaId
               WHEN vehiculo.Numero % 5 = 0 THEN @CompletadaId
               WHEN vehiculo.Numero % 3 = 0 THEN @EnProcesoId
               ELSE @PendienteId
           END,
           DATEADD(DAY, -((vehiculo.Numero - 1) % 180), @FechaBase)
    FROM @VehiculosSeed AS vehiculo
    JOIN @ProblemaIds AS problema ON problema.Posicion = ((vehiculo.Numero - 1) % 12) + 1;

    INSERT INTO taller.OrdenTrabajo (VehiculoId, FechaIngreso, ProblemaReportadoId, EstadoOrdenId, EstadoExistenciaId, CreadoPorUsuarioId)
    SELECT semilla.VehiculoId, semilla.FechaIngreso, semilla.ProblemaReportadoId,
           semilla.EstadoOrdenId, @ActivoId, @UsuarioSistemaId
    FROM @OrdenesSeed AS semilla
    WHERE NOT EXISTS (
        SELECT 1
        FROM taller.OrdenTrabajo AS existente
        WHERE existente.VehiculoId = semilla.VehiculoId
          AND existente.ProblemaReportadoId = semilla.ProblemaReportadoId
          AND existente.CreadoPorUsuarioId = @UsuarioSistemaId
    );

    UPDATE semilla
    SET OrdenTrabajoId = existente.OrdenTrabajoId
    FROM @OrdenesSeed AS semilla
    JOIN taller.OrdenTrabajo AS existente
      ON existente.VehiculoId = semilla.VehiculoId
     AND existente.ProblemaReportadoId = semilla.ProblemaReportadoId
     AND existente.CreadoPorUsuarioId = @UsuarioSistemaId;

    IF EXISTS (SELECT 1 FROM @OrdenesSeed WHERE OrdenTrabajoId IS NULL)
        THROW 50104, 'No se pudieron resolver todas las ordenes de demostracion.', 1;

    INSERT INTO taller.DetalleOrdenTrabajo (OrdenTrabajoId, ServicioId, Cantidad, PrecioUnitarioAplicado, EstadoExistenciaId, CreadoPorUsuarioId)
    SELECT orden.OrdenTrabajoId,
           servicio.ServicioId,
           CASE WHEN (orden.Numero + detalle.Desfase) % 9 = 0 THEN 2.00 ELSE 1.00 END,
           servicio.PrecioBase,
           @ActivoId,
           @UsuarioSistemaId
    FROM @OrdenesSeed AS orden
    CROSS JOIN (VALUES (0), (5), (11)) AS detalle(Desfase)
    JOIN @ServicioIds AS servicio
      ON servicio.Posicion = ((orden.Numero + detalle.Desfase - 1) % 20) + 1
    WHERE NOT EXISTS (
        SELECT 1
        FROM taller.DetalleOrdenTrabajo AS existente
        WHERE existente.OrdenTrabajoId = orden.OrdenTrabajoId
          AND existente.ServicioId = servicio.ServicioId
    );

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;
GO

SELECT
    (SELECT COUNT(*) FROM clientes.Cliente WHERE CorreoElectronico LIKE N'flota.cliente.%@example.test') AS ClientesDemo,
    (SELECT COUNT(*) FROM clientes.Vehiculo WHERE Placa LIKE N'FLO-%') AS VehiculosDemo,
    (SELECT COUNT(*) FROM taller.OrdenTrabajo AS o
        JOIN clientes.Vehiculo AS v ON v.VehiculoId = o.VehiculoId
        WHERE v.Placa LIKE N'FLO-%') AS OrdenesDemo,
    (SELECT COUNT(*) FROM taller.DetalleOrdenTrabajo AS d
        JOIN taller.OrdenTrabajo AS o ON o.OrdenTrabajoId = d.OrdenTrabajoId
        JOIN clientes.Vehiculo AS v ON v.VehiculoId = o.VehiculoId
        WHERE v.Placa LIKE N'FLO-%') AS DetallesDemo;
GO
