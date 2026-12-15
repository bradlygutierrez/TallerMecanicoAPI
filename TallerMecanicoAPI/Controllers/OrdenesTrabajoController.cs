using Application.Dtos;
using Application.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace TallerMecanicoAPI.Controllers;

[ApiController]
[Authorize(Policy = "Pantalla:ordenes")]
[Route("api/ordenes-trabajo")]
public class OrdenesTrabajoController(IOrdenTrabajoService servicio) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<OrdenTrabajoDto>>> Listar(
        [FromQuery] int? vehiculoId, [FromQuery] int? estadoOrdenId, CancellationToken ct) =>
        Ok(await servicio.ListarAsync(vehiculoId, estadoOrdenId, ct));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrdenTrabajoDto>> Obtener(int id, CancellationToken ct)
    {
        var orden = await servicio.ObtenerAsync(id, ct);
        return orden is null ? NotFound() : Ok(orden);
    }

    [HttpGet("seguimiento/{placa}")]
    [AllowAnonymous]
    public async Task<ActionResult<SeguimientoVehiculoDto>> Seguimiento(string placa, CancellationToken ct)
    {
        var seguimiento = await servicio.ObtenerSeguimientoAsync(placa, ct);
        return seguimiento is null ? NotFound() : Ok(seguimiento);
    }

    [HttpPost]
    [Authorize(Roles = RolesNombres.Administrador)]
    public async Task<ActionResult<OrdenTrabajoDto>> Crear([FromBody] OrdenTrabajoCrearDto dto, CancellationToken ct)
    {
        var orden = await servicio.CrearAsync(dto, ct);
        return CreatedAtAction(nameof(Obtener), new { id = orden.Id }, orden);
    }

    [HttpPut("{id:int}/estado")]
    public async Task<ActionResult<OrdenTrabajoDto>> CambiarEstado(
        int id, [FromBody] CambiarEstadoOrdenDto dto, CancellationToken ct)
    {
        var orden = await servicio.CambiarEstadoAsync(id, dto, ct);
        return orden is null ? NotFound() : Ok(orden);
    }
}
