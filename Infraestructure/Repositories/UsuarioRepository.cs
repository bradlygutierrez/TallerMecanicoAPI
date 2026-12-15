using Domain.Entities;
using Domain.Interfaces;
using Infraestructure.Database;
using Microsoft.EntityFrameworkCore;

namespace Infraestructure.Repositories;

public class UsuarioRepository(TallerDbContext contexto) : Repository<Usuario>(contexto), IUsuarioRepository
{
    public Task<Usuario?> ObtenerPorNombreAsync(string nombreUsuario, CancellationToken ct = default) =>
        Set.Include(u => u.Rol).ThenInclude(r => r.PermisosPantalla)
            .FirstOrDefaultAsync(u => u.NombreUsuario == nombreUsuario, ct);

    public Task<List<Usuario>> ListarConRolesAsync(CancellationToken ct = default) =>
        Set.AsNoTracking().Include(u => u.Rol).ThenInclude(r => r.PermisosPantalla)
            .OrderBy(u => u.NombreUsuario).ToListAsync(ct);

    public Task<Usuario?> ObtenerConRolAsync(int id, CancellationToken ct = default) =>
        Set.Include(u => u.Rol).ThenInclude(r => r.PermisosPantalla)
            .FirstOrDefaultAsync(u => u.Id == id, ct);

    public async Task<IReadOnlyList<string>> ObtenerPantallasAsync(int id, CancellationToken ct = default) =>
        await Set.AsNoTracking().Where(u => u.Id == id)
            .SelectMany(u => u.Rol.PermisosPantalla.Select(p => p.Pantalla))
            .ToListAsync(ct);

    public Task<bool> ExisteNombreAsync(string nombreUsuario, CancellationToken ct = default) =>
        Set.IgnoreQueryFilters().AnyAsync(u => u.NombreUsuario == nombreUsuario, ct);
}
