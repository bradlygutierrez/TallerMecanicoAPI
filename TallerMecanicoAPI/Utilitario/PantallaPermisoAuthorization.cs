using Application.Services;
using Domain.Entities;
using Domain.Interfaces;
using Microsoft.AspNetCore.Authorization;

namespace TallerMecanicoAPI.Utilitario;

public sealed record PantallaPermisoRequirement(IReadOnlyCollection<string> Pantallas) : IAuthorizationRequirement;

public sealed class PantallaPermisoAuthorizationHandler(IUsuarioRepository usuarios)
    : AuthorizationHandler<PantallaPermisoRequirement>
{
    protected override async Task HandleRequirementAsync(
        AuthorizationHandlerContext context, PantallaPermisoRequirement requirement)
    {
        if (context.User.IsInRole(RolesNombres.Administrador))
        {
            context.Succeed(requirement);
            return;
        }

        if (!int.TryParse(context.User.FindFirst("sub")?.Value, out var usuarioId))
            return;

        var pantallas = await usuarios.ObtenerPantallasAsync(usuarioId);
        if (pantallas.Any(p => requirement.Pantallas.Contains(p, StringComparer.Ordinal)))
            context.Succeed(requirement);
    }
}
