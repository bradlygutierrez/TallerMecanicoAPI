-- Datos de prueba (opcional).
-- Generado a partir de: 04_DatosPrueba.sql (sin separadores GO).
-- Archivo GENERADO: no editar a mano; regenerar con Scripts/somee/generar.ps1.
-- Debe correrse sobre una base nueva.
SET XACT_ABORT ON;

-- ===== 04_DatosPrueba.sql =====
EXEC(N'/*
  DATOS FICTICIOS DE PRUEBA
  Ejecutar sobre la base de la aplicación después de 01_Taller_SQLServer2022_Schemas.sql.
  Es seguro volver a ejecutarlo: omite los registros de demostración existentes.
  No inserta ni modifica usuarios; usa el usuario "sistema" existente solo para auditoría.
*/

SET NOCOUNT ON;
SET XACT_ABORT ON;

DECLARE
    @UsuarioSistemaId INT,
    @ActivoId INT,
    @PendienteId INT,
    @EnProcesoId INT,
    @CompletadaId INT,
    @CanceladaId INT,
    @ToyotaId INT,
    @HondaId INT,
    @CorollaId INT,
    @HiluxId INT,
    @CivicId INT,
    @CrvId INT,
    @ServicioAceiteId INT,
    @ServicioFrenosId INT,
    @ServicioDiagnosticoId INT,
    @ProblemaMantenimientoId INT,
    @ProblemaFrenosId INT,
    @ProblemaVibracionId INT,
    @ProblemaEncendidoId INT,
    @ClienteAnaId INT,
    @ClienteCarlosId INT,
    @Vehiculo001Id INT,
    @Vehiculo002Id INT,
    @Vehiculo003Id INT,
    @Vehiculo004Id INT,
    @Orden001Id INT,
    @Orden002Id INT,
    @Orden003Id INT,
    @Orden004Id INT;

BEGIN TRY
    BEGIN TRANSACTION;

    SELECT @UsuarioSistemaId = UsuarioId
    FROM seguridad.Usuario
    WHERE NombreUsuario = N''sistema'';

    SELECT @ActivoId = EstadoExistenciaId
    FROM catalogos.EstadoExistencia
    WHERE Nombre = N''Activo'';

    SELECT @PendienteId = EstadoOrdenId FROM catalogos.EstadoOrden WHERE Nombre = N''Pendiente'';
    SELECT @EnProcesoId = EstadoOrdenId FROM catalogos.EstadoOrden WHERE Nombre = N''EnProceso'';
    SELECT @CompletadaId = EstadoOrdenId FROM catalogos.EstadoOrden WHERE Nombre = N''Completada'';
    SELECT @CanceladaId = EstadoOrdenId FROM catalogos.EstadoOrden WHERE Nombre = N''Cancelada'';

    IF @UsuarioSistemaId IS NULL
        THROW 50001, ''No existe el usuario de auditoria sistema. Ejecuta primero el script de instalacion inicial.'', 1;
    IF @ActivoId IS NULL OR @PendienteId IS NULL OR @EnProcesoId IS NULL
        OR @CompletadaId IS NULL OR @CanceladaId IS NULL
        THROW 50002, ''Faltan estados base. Ejecuta primero el script de instalacion inicial.'', 1;

    IF NOT EXISTS (SELECT 1 FROM catalogos.Marca WHERE Nombre = N''Demo Toyota'')
        INSERT INTO catalogos.Marca (Nombre, PaisOrigen, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''Demo Toyota'', N''Japon'', @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM catalogos.Marca WHERE Nombre = N''Demo Honda'')
        INSERT INTO catalogos.Marca (Nombre, PaisOrigen, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''Demo Honda'', N''Japon'', @ActivoId, @UsuarioSistemaId);

    SELECT @ToyotaId = MarcaId FROM catalogos.Marca WHERE Nombre = N''Demo Toyota'';
    SELECT @HondaId = MarcaId FROM catalogos.Marca WHERE Nombre = N''Demo Honda'';

    IF NOT EXISTS (SELECT 1 FROM catalogos.Modelo WHERE MarcaId = @ToyotaId AND Nombre = N''Demo Corolla'')
        INSERT INTO catalogos.Modelo (MarcaId, Nombre, Descripcion, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@ToyotaId, N''Demo Corolla'', N''Modelo ficticio para datos de prueba'', @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM catalogos.Modelo WHERE MarcaId = @ToyotaId AND Nombre = N''Demo Hilux'')
        INSERT INTO catalogos.Modelo (MarcaId, Nombre, Descripcion, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@ToyotaId, N''Demo Hilux'', N''Modelo ficticio para datos de prueba'', @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM catalogos.Modelo WHERE MarcaId = @HondaId AND Nombre = N''Demo Civic'')
        INSERT INTO catalogos.Modelo (MarcaId, Nombre, Descripcion, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@HondaId, N''Demo Civic'', N''Modelo ficticio para datos de prueba'', @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM catalogos.Modelo WHERE MarcaId = @HondaId AND Nombre = N''Demo CR-V'')
        INSERT INTO catalogos.Modelo (MarcaId, Nombre, Descripcion, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@HondaId, N''Demo CR-V'', N''Modelo ficticio para datos de prueba'', @ActivoId, @UsuarioSistemaId);

    SELECT @CorollaId = ModeloId FROM catalogos.Modelo WHERE MarcaId = @ToyotaId AND Nombre = N''Demo Corolla'';
    SELECT @HiluxId = ModeloId FROM catalogos.Modelo WHERE MarcaId = @ToyotaId AND Nombre = N''Demo Hilux'';
    SELECT @CivicId = ModeloId FROM catalogos.Modelo WHERE MarcaId = @HondaId AND Nombre = N''Demo Civic'';
    SELECT @CrvId = ModeloId FROM catalogos.Modelo WHERE MarcaId = @HondaId AND Nombre = N''Demo CR-V'';

    IF NOT EXISTS (SELECT 1 FROM catalogos.Servicio WHERE Nombre = N''Demo Cambio de aceite'')
        INSERT INTO catalogos.Servicio (Nombre, Descripcion, PrecioBase, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''Demo Cambio de aceite'', N''Servicio ficticio de prueba'', 850.00, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM catalogos.Servicio WHERE Nombre = N''Demo Revision de frenos'')
        INSERT INTO catalogos.Servicio (Nombre, Descripcion, PrecioBase, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''Demo Revision de frenos'', N''Servicio ficticio de prueba'', 1200.00, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM catalogos.Servicio WHERE Nombre = N''Demo Diagnostico general'')
        INSERT INTO catalogos.Servicio (Nombre, Descripcion, PrecioBase, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''Demo Diagnostico general'', N''Servicio ficticio de prueba'', 500.00, @ActivoId, @UsuarioSistemaId);

    SELECT @ServicioAceiteId = ServicioId FROM catalogos.Servicio WHERE Nombre = N''Demo Cambio de aceite'';
    SELECT @ServicioFrenosId = ServicioId FROM catalogos.Servicio WHERE Nombre = N''Demo Revision de frenos'';
    SELECT @ServicioDiagnosticoId = ServicioId FROM catalogos.Servicio WHERE Nombre = N''Demo Diagnostico general'';

    IF NOT EXISTS (SELECT 1 FROM catalogos.ProblemaReportado WHERE Nombre = N''Demo Mantenimiento preventivo'')
        INSERT INTO catalogos.ProblemaReportado (Nombre, Descripcion, CreadoPorUsuarioId)
        VALUES (N''Demo Mantenimiento preventivo'', N''Motivo ficticio para datos de prueba'', @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM catalogos.ProblemaReportado WHERE Nombre = N''Demo Ruido al frenar'')
        INSERT INTO catalogos.ProblemaReportado (Nombre, Descripcion, CreadoPorUsuarioId)
        VALUES (N''Demo Ruido al frenar'', N''Motivo ficticio para datos de prueba'', @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM catalogos.ProblemaReportado WHERE Nombre = N''Demo Vibracion al conducir'')
        INSERT INTO catalogos.ProblemaReportado (Nombre, Descripcion, CreadoPorUsuarioId)
        VALUES (N''Demo Vibracion al conducir'', N''Motivo ficticio para datos de prueba'', @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM catalogos.ProblemaReportado WHERE Nombre = N''Demo Falla de encendido'')
        INSERT INTO catalogos.ProblemaReportado (Nombre, Descripcion, CreadoPorUsuarioId)
        VALUES (N''Demo Falla de encendido'', N''Motivo ficticio para datos de prueba'', @UsuarioSistemaId);

    SELECT @ProblemaMantenimientoId = ProblemaReportadoId FROM catalogos.ProblemaReportado WHERE Nombre = N''Demo Mantenimiento preventivo'';
    SELECT @ProblemaFrenosId = ProblemaReportadoId FROM catalogos.ProblemaReportado WHERE Nombre = N''Demo Ruido al frenar'';
    SELECT @ProblemaVibracionId = ProblemaReportadoId FROM catalogos.ProblemaReportado WHERE Nombre = N''Demo Vibracion al conducir'';
    SELECT @ProblemaEncendidoId = ProblemaReportadoId FROM catalogos.ProblemaReportado WHERE Nombre = N''Demo Falla de encendido'';

    IF NOT EXISTS (SELECT 1 FROM clientes.Cliente WHERE CorreoElectronico = N''ana.demo.001@example.test'')
        INSERT INTO clientes.Cliente (NombreCompleto, Telefono, CorreoElectronico, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''Ana Demo'', N''+505 8000 0001'', N''ana.demo.001@example.test'', @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM clientes.Cliente WHERE CorreoElectronico = N''carlos.demo.002@example.test'')
        INSERT INTO clientes.Cliente (NombreCompleto, Telefono, CorreoElectronico, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''Carlos Demo'', N''+505 8000 0002'', N''carlos.demo.002@example.test'', @ActivoId, @UsuarioSistemaId);

    SELECT @ClienteAnaId = ClienteId FROM clientes.Cliente WHERE CorreoElectronico = N''ana.demo.001@example.test'';
    SELECT @ClienteCarlosId = ClienteId FROM clientes.Cliente WHERE CorreoElectronico = N''carlos.demo.002@example.test'';

    IF EXISTS (SELECT 1 FROM clientes.Vehiculo WHERE Placa = N''DEMO-001''
        AND (MarcaId <> @ToyotaId OR ModeloId <> @CorollaId OR ClienteId <> @ClienteAnaId))
        THROW 50003, ''La placa DEMO-001 ya existe asociada a otros datos.'', 1;
    IF EXISTS (SELECT 1 FROM clientes.Vehiculo WHERE Placa = N''DEMO-002''
        AND (MarcaId <> @ToyotaId OR ModeloId <> @HiluxId OR ClienteId <> @ClienteAnaId))
        THROW 50004, ''La placa DEMO-002 ya existe asociada a otros datos.'', 1;
    IF EXISTS (SELECT 1 FROM clientes.Vehiculo WHERE Placa = N''DEMO-003''
        AND (MarcaId <> @HondaId OR ModeloId <> @CivicId OR ClienteId <> @ClienteCarlosId))
        THROW 50005, ''La placa DEMO-003 ya existe asociada a otros datos.'', 1;
    IF EXISTS (SELECT 1 FROM clientes.Vehiculo WHERE Placa = N''DEMO-004''
        AND (MarcaId <> @HondaId OR ModeloId <> @CrvId OR ClienteId <> @ClienteCarlosId))
        THROW 50006, ''La placa DEMO-004 ya existe asociada a otros datos.'', 1;

    IF NOT EXISTS (SELECT 1 FROM clientes.Vehiculo WHERE Placa = N''DEMO-001'')
        INSERT INTO clientes.Vehiculo (Placa, MarcaId, ModeloId, AnioFabricacion, ClienteId, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''DEMO-001'', @ToyotaId, @CorollaId, 2020, @ClienteAnaId, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM clientes.Vehiculo WHERE Placa = N''DEMO-002'')
        INSERT INTO clientes.Vehiculo (Placa, MarcaId, ModeloId, AnioFabricacion, ClienteId, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''DEMO-002'', @ToyotaId, @HiluxId, 2022, @ClienteAnaId, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM clientes.Vehiculo WHERE Placa = N''DEMO-003'')
        INSERT INTO clientes.Vehiculo (Placa, MarcaId, ModeloId, AnioFabricacion, ClienteId, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''DEMO-003'', @HondaId, @CivicId, 2019, @ClienteCarlosId, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM clientes.Vehiculo WHERE Placa = N''DEMO-004'')
        INSERT INTO clientes.Vehiculo (Placa, MarcaId, ModeloId, AnioFabricacion, ClienteId, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (N''DEMO-004'', @HondaId, @CrvId, 2023, @ClienteCarlosId, @ActivoId, @UsuarioSistemaId);

    SELECT @Vehiculo001Id = VehiculoId FROM clientes.Vehiculo WHERE Placa = N''DEMO-001'';
    SELECT @Vehiculo002Id = VehiculoId FROM clientes.Vehiculo WHERE Placa = N''DEMO-002'';
    SELECT @Vehiculo003Id = VehiculoId FROM clientes.Vehiculo WHERE Placa = N''DEMO-003'';
    SELECT @Vehiculo004Id = VehiculoId FROM clientes.Vehiculo WHERE Placa = N''DEMO-004'';

    IF NOT EXISTS (SELECT 1 FROM taller.OrdenTrabajo WHERE VehiculoId = @Vehiculo001Id AND ProblemaReportadoId = @ProblemaMantenimientoId)
        INSERT INTO taller.OrdenTrabajo (VehiculoId, FechaIngreso, ProblemaReportadoId, EstadoOrdenId, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Vehiculo001Id, DATEADD(MINUTE, -4, SYSUTCDATETIME()), @ProblemaMantenimientoId, @PendienteId, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM taller.OrdenTrabajo WHERE VehiculoId = @Vehiculo002Id AND ProblemaReportadoId = @ProblemaFrenosId)
        INSERT INTO taller.OrdenTrabajo (VehiculoId, FechaIngreso, ProblemaReportadoId, EstadoOrdenId, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Vehiculo002Id, DATEADD(MINUTE, -3, SYSUTCDATETIME()), @ProblemaFrenosId, @EnProcesoId, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM taller.OrdenTrabajo WHERE VehiculoId = @Vehiculo003Id AND ProblemaReportadoId = @ProblemaVibracionId)
        INSERT INTO taller.OrdenTrabajo (VehiculoId, FechaIngreso, ProblemaReportadoId, EstadoOrdenId, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Vehiculo003Id, DATEADD(MINUTE, -2, SYSUTCDATETIME()), @ProblemaVibracionId, @CompletadaId, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM taller.OrdenTrabajo WHERE VehiculoId = @Vehiculo004Id AND ProblemaReportadoId = @ProblemaEncendidoId)
        INSERT INTO taller.OrdenTrabajo (VehiculoId, FechaIngreso, ProblemaReportadoId, EstadoOrdenId, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Vehiculo004Id, DATEADD(MINUTE, -1, SYSUTCDATETIME()), @ProblemaEncendidoId, @CanceladaId, @ActivoId, @UsuarioSistemaId);

    SELECT @Orden001Id = OrdenTrabajoId FROM taller.OrdenTrabajo WHERE VehiculoId = @Vehiculo001Id AND ProblemaReportadoId = @ProblemaMantenimientoId;
    SELECT @Orden002Id = OrdenTrabajoId FROM taller.OrdenTrabajo WHERE VehiculoId = @Vehiculo002Id AND ProblemaReportadoId = @ProblemaFrenosId;
    SELECT @Orden003Id = OrdenTrabajoId FROM taller.OrdenTrabajo WHERE VehiculoId = @Vehiculo003Id AND ProblemaReportadoId = @ProblemaVibracionId;
    SELECT @Orden004Id = OrdenTrabajoId FROM taller.OrdenTrabajo WHERE VehiculoId = @Vehiculo004Id AND ProblemaReportadoId = @ProblemaEncendidoId;

    IF NOT EXISTS (SELECT 1 FROM taller.DetalleOrdenTrabajo WHERE OrdenTrabajoId = @Orden001Id AND ServicioId = @ServicioAceiteId)
        INSERT INTO taller.DetalleOrdenTrabajo (OrdenTrabajoId, ServicioId, Cantidad, PrecioUnitarioAplicado, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Orden001Id, @ServicioAceiteId, 1, 850.00, @ActivoId, @UsuarioSistemaId);
    IF NOT EXISTS (SELECT 1 FROM taller.DetalleOrdenTrabajo WHERE OrdenTrabajoId = @Orden001Id AND ServicioId = @ServicioDiagnosticoId)
        INSERT INTO taller.DetalleOrdenTrabajo (OrdenTrabajoId, ServicioId, Cantidad, PrecioUnitarioAplicado, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Orden001Id, @ServicioDiagnosticoId, 1, 500.00, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM taller.DetalleOrdenTrabajo WHERE OrdenTrabajoId = @Orden002Id AND ServicioId = @ServicioFrenosId)
        INSERT INTO taller.DetalleOrdenTrabajo (OrdenTrabajoId, ServicioId, Cantidad, PrecioUnitarioAplicado, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Orden002Id, @ServicioFrenosId, 1, 1200.00, @ActivoId, @UsuarioSistemaId);
    IF NOT EXISTS (SELECT 1 FROM taller.DetalleOrdenTrabajo WHERE OrdenTrabajoId = @Orden002Id AND ServicioId = @ServicioDiagnosticoId)
        INSERT INTO taller.DetalleOrdenTrabajo (OrdenTrabajoId, ServicioId, Cantidad, PrecioUnitarioAplicado, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Orden002Id, @ServicioDiagnosticoId, 1, 500.00, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM taller.DetalleOrdenTrabajo WHERE OrdenTrabajoId = @Orden003Id AND ServicioId = @ServicioAceiteId)
        INSERT INTO taller.DetalleOrdenTrabajo (OrdenTrabajoId, ServicioId, Cantidad, PrecioUnitarioAplicado, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Orden003Id, @ServicioAceiteId, 1, 850.00, @ActivoId, @UsuarioSistemaId);

    IF NOT EXISTS (SELECT 1 FROM taller.DetalleOrdenTrabajo WHERE OrdenTrabajoId = @Orden004Id AND ServicioId = @ServicioDiagnosticoId)
        INSERT INTO taller.DetalleOrdenTrabajo (OrdenTrabajoId, ServicioId, Cantidad, PrecioUnitarioAplicado, EstadoExistenciaId, CreadoPorUsuarioId)
        VALUES (@Orden004Id, @ServicioDiagnosticoId, 1, 500.00, @ActivoId, @UsuarioSistemaId);

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0 ROLLBACK TRANSACTION;
    THROW;
END CATCH;');

EXEC(N'SELECT v.Placa, m.Nombre AS Marca, mo.Nombre AS Modelo, c.NombreCompleto AS Cliente,
       eo.Nombre AS EstadoOrden, t.Total
FROM taller.OrdenTrabajo AS o
JOIN clientes.Vehiculo AS v ON v.VehiculoId = o.VehiculoId
JOIN catalogos.Marca AS m ON m.MarcaId = v.MarcaId
JOIN catalogos.Modelo AS mo ON mo.ModeloId = v.ModeloId
JOIN clientes.Cliente AS c ON c.ClienteId = v.ClienteId
JOIN catalogos.EstadoOrden AS eo ON eo.EstadoOrdenId = o.EstadoOrdenId
JOIN taller.vw_TotalOrdenTrabajo AS t ON t.OrdenTrabajoId = o.OrdenTrabajoId
WHERE v.Placa IN (N''DEMO-001'', N''DEMO-002'', N''DEMO-003'', N''DEMO-004'')
ORDER BY v.Placa;');

