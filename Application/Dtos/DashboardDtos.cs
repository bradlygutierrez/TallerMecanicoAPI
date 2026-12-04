namespace Application.Dtos;

public record DashboardDto(
    Dictionary<string, int> OrdenesPorEstado,
    int OrdenesAbiertas,
    int OrdenesIngresadasHoy,
    decimal IngresosDelMes,
    int ClientesActivos,
    int VehiculosActivos);
