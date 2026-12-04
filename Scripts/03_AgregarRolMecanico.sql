/* Ejecutar UNA vez sobre TallerMecanicoDB, después del script 02. Agrega el rol Mecanico (idempotente). */
USE TallerMecanicoDB;
GO
IF NOT EXISTS (SELECT 1 FROM seguridad.Rol WHERE Nombre = N'Mecanico')
    INSERT INTO seguridad.Rol (Nombre, Descripcion, CreadoPorUsuarioId)
    VALUES (N'Mecanico', N'Atiende las órdenes y avanza su estado', (SELECT UsuarioId FROM seguridad.Usuario WHERE NombreUsuario = N'sistema'));
GO
