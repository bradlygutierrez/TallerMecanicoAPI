using Domain.Entities;
using Domain.Interfaces;
using Infraestructure.Database;
using Microsoft.EntityFrameworkCore;

namespace Infraestructure.Repositories;

public class OrdenTrabajoRepository(TallerDbContext contexto)
    : Repository<OrdenTrabajo>(contexto), IOrdenTrabajoRepository
{
    public Task<OrdenTrabajo?> ObtenerConDetallesAsync(int id, CancellationToken ct = default) =>
        Set.Include(o => o.Detalles).FirstOrDefaultAsync(o => o.Id == id, ct);

    public Task<List<OrdenTrabajo>> BuscarAsync(int? vehiculoId, int? estadoOrdenId, CancellationToken ct = default)
    {
        var consulta = Set.AsNoTracking();
        if (vehiculoId.HasValue) consulta = consulta.Where(o => o.VehiculoId == vehiculoId.Value);
        if (estadoOrdenId.HasValue) consulta = consulta.Where(o => o.EstadoOrdenId == estadoOrdenId.Value);
        return consulta.OrderByDescending(o => o.FechaIngreso).ToListAsync(ct);
    }

    public async Task<Dictionary<int, decimal>> ObtenerTotalesAsync(IEnumerable<int> ordenIds, CancellationToken ct = default)
    {
        var ids = ordenIds.ToList();
        return await Contexto.TotalesOrden
            .Where(t => ids.Contains(t.OrdenTrabajoId))
            .ToDictionaryAsync(t => t.OrdenTrabajoId, t => t.Total, ct);
    }

    public Task<OrdenTrabajo?> ObtenerUltimaPorPlacaAsync(string placa, CancellationToken ct = default) =>
        Set.AsNoTracking().Include(o => o.Vehiculo).Include(o => o.EstadoOrden)
            .Where(o => o.Vehiculo.Placa == placa)
            .OrderByDescending(o => o.FechaIngreso)
            .FirstOrDefaultAsync(ct);

    public Task<Dictionary<int, int>> ContarPorEstadoAsync(CancellationToken ct = default) =>
        Set.GroupBy(o => o.EstadoOrdenId).Select(g => new { g.Key, N = g.Count() })
            .ToDictionaryAsync(x => x.Key, x => x.N, ct);

    public Task<int> ContarIngresadasDesdeAsync(DateTime desde, CancellationToken ct = default) =>
        Set.CountAsync(o => o.FechaIngreso >= desde, ct);

    public async Task<decimal> SumarTotalCompletadasDesdeAsync(DateTime desde, CancellationToken ct = default) =>
        // Una orden completada ya no cambia: FechaActualizacion es su fecha de cierre.
        await (from o in Set
               join t in Contexto.TotalesOrden on o.Id equals t.OrdenTrabajoId
               where o.EstadoOrdenId == EstadoOrdenIds.Completada && o.FechaActualizacion >= desde
               select t.Total).SumAsync(ct);
}
