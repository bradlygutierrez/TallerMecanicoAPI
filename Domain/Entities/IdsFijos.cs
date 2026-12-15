namespace Domain.Entities;

/// <summary>Ids generados por el script de arranque (IDENTITY empieza en 1, en el orden de inserción).</summary>
public static class EstadoExistenciaIds
{
    public const int Activo = 1;
    public const int Inactivo = 2;
}

public static class EstadoOrdenIds
{
    public const int Pendiente = 1;
    public const int EnProceso = 2;
    public const int Completada = 3;
    public const int Cancelada = 4;

    /// <summary>Flujo del carro en el taller: Pendiente → EnProceso → Completada; se puede cancelar antes de completar.</summary>
    public static bool PuedeCambiar(int desde, int hacia) => (desde, hacia) is
        (Pendiente, EnProceso) or (Pendiente, Cancelada) or (EnProceso, Completada) or (EnProceso, Cancelada);
}

public static class UsuarioIds
{
    /// <summary>Usuario 'sistema': actor de auditoría cuando no hay un usuario autenticado.</summary>
    public const int Sistema = 1;
}

public static class RolesNombres
{
    public const string Administrador = "Administrador";
    public const string Mecanico = "Mecanico";
}

public static class PantallasIds
{
    public const string Catalogos = "catalogos";
    public const string Clientes = "clientes";
    public const string Vehiculos = "vehiculos";
    public const string Ordenes = "ordenes";

    public static IReadOnlyList<string> Asignables { get; } = Array.AsReadOnly(new[]
    {
        Catalogos,
        Clientes,
        Vehiculos,
        Ordenes
    });

    public static string Politica(string pantalla) => $"Pantalla:{pantalla}";
}
