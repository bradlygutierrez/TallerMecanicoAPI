using Domain.Entities;
using Domain.Interfaces;
using Infraestructure.Database;
using Microsoft.EntityFrameworkCore;

namespace Infraestructure.Repositories;

public class RolRepository(TallerDbContext contexto) : Repository<Rol>(contexto), IRolRepository
{
    public Task<List<Rol>> ListarConPermisosAsync(CancellationToken ct = default) =>
        Set.AsNoTracking().Include(r => r.PermisosPantalla)
            .OrderBy(r => r.Nombre).ToListAsync(ct);

    public Task<Rol?> ObtenerConPermisosAsync(int id, CancellationToken ct = default) =>
        Set.Include(r => r.PermisosPantalla).FirstOrDefaultAsync(r => r.Id == id, ct);

    public Task<bool> ExisteNombreAsync(string nombre, CancellationToken ct = default) =>
        Set.AnyAsync(r => r.Nombre == nombre, ct);

    public void ReemplazarPermisosPantalla(Rol rol, IReadOnlyCollection<string> pantallas)
    {
        var solicitadas = pantallas.ToHashSet(StringComparer.Ordinal);
        var eliminar = rol.PermisosPantalla.Where(p => !solicitadas.Contains(p.Pantalla)).ToList();
        Contexto.PermisosRolPantalla.RemoveRange(eliminar);
        foreach (var permiso in eliminar)
            rol.PermisosPantalla.Remove(permiso);

        foreach (var pantalla in solicitadas.Except(rol.PermisosPantalla.Select(p => p.Pantalla), StringComparer.Ordinal))
            rol.PermisosPantalla.Add(new RolPermisoPantalla
            {
                RolId = rol.Id,
                Pantalla = pantalla,
                Rol = rol
            });
    }
}
