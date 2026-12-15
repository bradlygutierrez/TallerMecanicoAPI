using Application.Dtos;
using Application.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace TallerMecanicoAPI.Controllers;

[ApiController]
[Authorize(Roles = RolesNombres.Administrador)]
[Route("api/roles")]
public class RolesController(IRolService servicio) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<RolDto>>> Listar(CancellationToken ct) =>
        Ok(await servicio.ListarAsync(ct));

    [HttpPost]
    public async Task<ActionResult<RolDto>> Crear([FromBody] CrearRolDto dto, CancellationToken ct)
    {
        var rol = await servicio.CrearAsync(dto, ct);
        return Created("/api/roles", rol);
    }

    [HttpPut("{id:int}/pantallas")]
    public async Task<ActionResult<RolDto>> ActualizarPermisos(
        int id, [FromBody] ActualizarPermisosRolDto dto, CancellationToken ct)
    {
        var rol = await servicio.ActualizarPermisosAsync(id, dto, ct);
        return rol is null ? NotFound() : Ok(rol);
    }
}
