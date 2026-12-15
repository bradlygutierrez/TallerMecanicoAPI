using System.ComponentModel.DataAnnotations;

namespace Application.Dtos;

public record LoginDto(
    [Required] string NombreUsuario,
    [Required] string Password);

public record LoginRespuestaDto(string Token, DateTime Expira, int UsuarioId, string NombreUsuario, string Rol, List<string> Pantallas);

public record RegistrarUsuarioDto(
    [Required, StringLength(80)] string NombreUsuario,
    [Required, StringLength(100, MinimumLength = 8)] string Password,
    [Range(1, int.MaxValue)] int RolId,
    [StringLength(25)] string? Telefono);

public record UsuarioDto(int Id, string NombreUsuario, int RolId, string Rol, string? Telefono, List<string> Pantallas);

public record ActualizarRolUsuarioDto([Range(1, int.MaxValue)] int RolId);

public record RolDto(int Id, string Nombre, string? Descripcion, List<string> Pantallas);

public record CrearRolDto(
    [Required, StringLength(80)] string Nombre,
    [StringLength(250)] string? Descripcion,
    [Required, MaxLength(4)] List<string> Pantallas);

public record ActualizarPermisosRolDto([Required, MaxLength(4)] List<string> Pantallas);

