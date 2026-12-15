using Application.Dtos;
using Application.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace TallerMecanicoAPI.Controllers;

[ApiController]
[Authorize(Roles = RolesNombres.Administrador)]
[Route("api/usuarios")]
public class UsuariosController(IAuthService servicio) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<UsuarioDto>>> Listar(CancellationToken ct) =>
        Ok(await servicio.ListarUsuariosAsync(ct));

    [HttpPut("{id:int}/rol")]
    public async Task<ActionResult<UsuarioDto>> ActualizarRol(
        int id, [FromBody] ActualizarRolUsuarioDto dto, CancellationToken ct)
    {
        var usuario = await servicio.ActualizarRolAsync(id, dto, ct);
        return usuario is null ? NotFound() : Ok(usuario);
    }
}
