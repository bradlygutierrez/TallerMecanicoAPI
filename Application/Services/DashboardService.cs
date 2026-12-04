using Application.Dtos;
using Domain.Entities;
using Domain.Interfaces;

namespace Application.Services;

public interface IDashboardService
{
    Task<DashboardDto> ObtenerAsync(CancellationToken ct = default);
}

public class DashboardService(
    IOrdenTrabajoRepository ordenes,
    IRepository<EstadoOrden> estados,
    IRepository<Cliente> clientes,
    IRepository<Vehiculo> vehiculos) : IDashboardService
{
    public async Task<DashboardDto> ObtenerAsync(CancellationToken ct = default)
    {
        // shortcut: días en UTC, no en la hora local del taller; cambiar si el negocio lo pide.
        var hoy = DateTime.UtcNow.Date;
        var inicioMes = new DateTime(hoy.Year, hoy.Month, 1, 0, 0, 0, DateTimeKind.Utc);

        // Llamadas secuenciales: el DbContext no admite consultas en paralelo.
        var porEstado = await ordenes.ContarPorEstadoAsync(ct);
        var listaEstados = await estados.ListarAsync(ct);
        var porNombre = listaEstados.ToDictionary(e => e.Nombre, e => porEstado.GetValueOrDefault(e.Id));

        return new DashboardDto(
            porNombre,
            porEstado.GetValueOrDefault(EstadoOrdenIds.Pendiente) + porEstado.GetValueOrDefault(EstadoOrdenIds.EnProceso),
            await ordenes.ContarIngresadasDesdeAsync(hoy, ct),
            await ordenes.SumarTotalCompletadasDesdeAsync(inicioMes, ct),
            await clientes.ContarAsync(ct),
            await vehiculos.ContarAsync(ct));
    }
}
