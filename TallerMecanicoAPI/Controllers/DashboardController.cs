using Application.Dtos;
using Application.Services;
using Domain.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace TallerMecanicoAPI.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize(Roles = RolesNombres.Administrador)]
public class DashboardController(IDashboardService servicio) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<DashboardDto>> Obtener(CancellationToken ct) => Ok(await servicio.ObtenerAsync(ct));
}
