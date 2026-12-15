using Application.Dtos;
using Domain.Entities;
using Domain.Interfaces;

namespace Application.Services;

/// <summary>Implementado en la API (Utilitario): hash de contraseñas.</summary>
public interface IPasswordHasher
{
    string Hashear(string password);
    bool Verificar(string hash, string password);
}

/// <summary>Implementado en la API (Utilitario): emisión del JWT.</summary>
public interface ITokenService
{
    (string Token, DateTime Expira) Generar(int usuarioId, string nombreUsuario, string rol);
}

public interface IAuthService
{
    Task<LoginRespuestaDto?> LoginAsync(LoginDto dto, CancellationToken ct = default);
    Task<UsuarioDto> RegistrarAsync(RegistrarUsuarioDto dto, CancellationToken ct = default);
    Task<List<UsuarioDto>> ListarUsuariosAsync(CancellationToken ct = default);
    Task<UsuarioDto?> ActualizarRolAsync(int id, ActualizarRolUsuarioDto dto, CancellationToken ct = default);
}

public class AuthService(
    IUsuarioRepository usuarios,
    IRolRepository roles,
    IPasswordHasher hasher,
    ITokenService tokens,
    IUnitOfWork unidadTrabajo) : IAuthService
{
    public async Task<LoginRespuestaDto?> LoginAsync(LoginDto dto, CancellationToken ct = default)
    {
        var usuario = await usuarios.ObtenerPorNombreAsync(dto.NombreUsuario, ct);

        // El usuario 'sistema' no tiene PasswordHash, por lo que nunca puede iniciar sesión.
        if (usuario is null || string.IsNullOrEmpty(usuario.PasswordHash) ||
            !hasher.Verificar(usuario.PasswordHash, dto.Password))
            return null;

        var pantallas = PantallasDe(usuario);
        var (token, expira) = tokens.Generar(usuario.Id, usuario.NombreUsuario, usuario.Rol.Nombre);
        return new LoginRespuestaDto(token, expira, usuario.Id, usuario.NombreUsuario, usuario.Rol.Nombre, pantallas);
    }

    public async Task<UsuarioDto> RegistrarAsync(RegistrarUsuarioDto dto, CancellationToken ct = default)
    {
        if (await usuarios.ExisteNombreAsync(dto.NombreUsuario, ct))
            throw new NegocioException("El nombre de usuario ya está en uso.");

        var rol = await roles.ObtenerConPermisosAsync(dto.RolId, ct)
            ?? throw new NegocioException("El rol no existe.");

        var usuario = new Usuario
        {
            RolId = rol.Id,
            Rol = rol,
            NombreUsuario = dto.NombreUsuario,
            Telefono = dto.Telefono,
            PasswordHash = hasher.Hashear(dto.Password),
            EstadoExistenciaId = EstadoExistenciaIds.Activo
        };

        await usuarios.AgregarAsync(usuario, ct);
        await unidadTrabajo.SaveChangesAsync(ct);
        usuario.Rol = rol;
        return MapearUsuario(usuario);
    }

    public async Task<List<UsuarioDto>> ListarUsuariosAsync(CancellationToken ct = default) =>
        (await usuarios.ListarConRolesAsync(ct))
            .Where(u => u.Id != UsuarioIds.Sistema)
            .Select(MapearUsuario).ToList();

    public async Task<UsuarioDto?> ActualizarRolAsync(
        int id, ActualizarRolUsuarioDto dto, CancellationToken ct = default)
    {
        if (id == UsuarioIds.Sistema)
            throw new NegocioException("No se puede modificar el usuario de sistema.");

        var usuario = await usuarios.ObtenerConRolAsync(id, ct);
        if (usuario is null) return null;
        if (usuario.Rol.Nombre == RolesNombres.Administrador)
            throw new NegocioException("No se puede cambiar el rol de un administrador.");

        var rol = await roles.ObtenerConPermisosAsync(dto.RolId, ct)
            ?? throw new NegocioException("El rol no existe.");
        usuario.RolId = rol.Id;
        usuario.Rol = rol;
        await unidadTrabajo.SaveChangesAsync(ct);
        return MapearUsuario(usuario);
    }

    private static List<string> PantallasDe(Usuario usuario) =>
        usuario.Rol.Nombre == RolesNombres.Administrador
            ? PantallasIds.Asignables.OrderBy(p => p, StringComparer.Ordinal).ToList()
            : usuario.Rol.PermisosPantalla.Select(p => p.Pantalla).OrderBy(p => p, StringComparer.Ordinal).ToList();

    private static UsuarioDto MapearUsuario(Usuario usuario) =>
        new(usuario.Id, usuario.NombreUsuario, usuario.RolId, usuario.Rol.Nombre, usuario.Telefono, PantallasDe(usuario));
}

public interface IRolService
{
    Task<List<RolDto>> ListarAsync(CancellationToken ct = default);
    Task<RolDto> CrearAsync(CrearRolDto dto, CancellationToken ct = default);
    Task<RolDto?> ActualizarPermisosAsync(int id, ActualizarPermisosRolDto dto, CancellationToken ct = default);
}

public class RolService(IRolRepository roles, IUnitOfWork unidadTrabajo) : IRolService
{
    public async Task<List<RolDto>> ListarAsync(CancellationToken ct = default) =>
        (await roles.ListarConPermisosAsync(ct)).Select(MapearRol).ToList();

    public async Task<RolDto> CrearAsync(CrearRolDto dto, CancellationToken ct = default)
    {
        var nombre = dto.Nombre.Trim();
        if (nombre.Equals(RolesNombres.Administrador, StringComparison.OrdinalIgnoreCase))
            throw new NegocioException("Ese nombre está reservado para el rol administrador.");
        if (nombre.Equals(RolesNombres.Mecanico, StringComparison.OrdinalIgnoreCase))
            throw new NegocioException("Ese nombre está reservado para el rol mecánico.");
        if (await roles.ExisteNombreAsync(nombre, ct))
            throw new NegocioException("Ya existe un rol con ese nombre.");

        var rol = new Rol
        {
            Nombre = nombre,
            Descripcion = string.IsNullOrWhiteSpace(dto.Descripcion) ? null : dto.Descripcion.Trim()
        };
        AgregarPermisos(rol, ValidarPantallas(dto.Pantallas));
        await roles.AgregarAsync(rol, ct);
        await unidadTrabajo.SaveChangesAsync(ct);
        return MapearRol(rol);
    }

    public async Task<RolDto?> ActualizarPermisosAsync(int id, ActualizarPermisosRolDto dto, CancellationToken ct = default)
    {
        var rol = await roles.ObtenerConPermisosAsync(id, ct);
        if (rol is null) return null;
        if (rol.Nombre == RolesNombres.Administrador)
            throw new NegocioException("Los administradores siempre tienen acceso completo.");

        roles.ReemplazarPermisosPantalla(rol, ValidarPantallas(dto.Pantallas));
        await unidadTrabajo.SaveChangesAsync(ct);
        return MapearRol(rol);
    }

    private static RolDto MapearRol(Rol rol) => new(
        rol.Id,
        rol.Nombre,
        rol.Descripcion,
        rol.Nombre == RolesNombres.Administrador
            ? PantallasIds.Asignables.OrderBy(p => p, StringComparer.Ordinal).ToList()
            : rol.PermisosPantalla.Select(p => p.Pantalla).OrderBy(p => p, StringComparer.Ordinal).ToList());

    private static void AgregarPermisos(Rol rol, IEnumerable<string> pantallas)
    {
        foreach (var pantalla in pantallas)
            rol.PermisosPantalla.Add(new RolPermisoPantalla { Pantalla = pantalla, Rol = rol });
    }

    private static List<string> ValidarPantallas(IEnumerable<string> pantallas)
    {
        var seleccionadas = pantallas.Distinct(StringComparer.Ordinal).ToList();
        if (seleccionadas.Count > PantallasIds.Asignables.Count ||
            seleccionadas.Any(p => !PantallasIds.Asignables.Contains(p, StringComparer.Ordinal)))
            throw new NegocioException("La lista incluye una pantalla no asignable.");
        return seleccionadas.OrderBy(p => p, StringComparer.Ordinal).ToList();
    }
}
