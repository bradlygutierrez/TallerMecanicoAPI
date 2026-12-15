using Application.Dtos;
using Application.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace TallerMecanicoAPI.Controllers;

[Authorize(Policy = "Pantalla:catalogos")]
[Route("api/marcas")]
public class MarcasController(ICrudService<MarcaDto, MarcaSaveDto> servicio)
    : CrudControllerBase<MarcaDto, MarcaSaveDto>(servicio);

[Authorize(Policy = "Pantalla:catalogos")]
[Route("api/modelos")]
public class ModelosController(ICrudService<ModeloDto, ModeloSaveDto> servicio)
    : CrudControllerBase<ModeloDto, ModeloSaveDto>(servicio);

[Authorize(Policy = "Pantalla:catalogos")]
[Route("api/servicios")]
public class ServiciosController(ICrudService<ServicioDto, ServicioSaveDto> servicio)
    : CrudControllerBase<ServicioDto, ServicioSaveDto>(servicio);

[Authorize(Policy = "Pantalla:catalogos")]
[Route("api/estados-orden")]
public class EstadosOrdenController(ICrudService<EstadoOrdenDto, EstadoOrdenSaveDto> servicio)
    : CrudControllerBase<EstadoOrdenDto, EstadoOrdenSaveDto>(servicio);

[Authorize(Policy = "Pantalla:catalogos")]
[Route("api/problemas-reportados")]
public class ProblemasReportadosController(ICrudService<ProblemaReportadoDto, ProblemaReportadoSaveDto> servicio)
    : CrudControllerBase<ProblemaReportadoDto, ProblemaReportadoSaveDto>(servicio);

[Authorize(Policy = "Pantalla:clientes")]
[Route("api/clientes")]
public class ClientesController(ICrudService<ClienteDto, ClienteSaveDto> servicio)
    : CrudControllerBase<ClienteDto, ClienteSaveDto>(servicio);

[Authorize(Policy = "Pantalla:vehiculos")]
[Route("api/vehiculos")]
public class VehiculosController(ICrudService<VehiculoDto, VehiculoSaveDto> servicio)
    : CrudControllerBase<VehiculoDto, VehiculoSaveDto>(servicio);
