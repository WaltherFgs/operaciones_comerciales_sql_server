using ComercioExterior.Business.Interfaces;
using ComercioExterior.Models;
using ComercioExterior.Models.DTOs;
using Microsoft.AspNetCore.Mvc;

namespace ComercioExterior.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OperacionesController : ControllerBase
{
    private readonly ILogger<OperacionesController> _logger;
    private readonly IOperacionService _operacionService;

    public OperacionesController(IOperacionService operacionService, ILogger<OperacionesController> logger)
    {
        _operacionService = operacionService;
        _logger = logger;
    }

    /// <summary>
    ///     Crear una nueva operación de comercio exterior
    /// </summary>
    /// <param name="operacion">Datos de la operación</param>
    /// <returns>ID de la operación creada</returns>
    [HttpPost]
    public async Task<IActionResult> CrearOperacion([FromBody] OperacionComercioExterior operacion)
    {
        try
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var id = await _operacionService.CrearOperacionAsync(operacion);
            _logger.LogInformation($"Operación creada con IdOperacion: {id}");

            return Ok(new { IdOperacion = id, Message = "Operación creada exitosamente" });
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning($"Error de validación: {ex.Message}");
            return BadRequest(new { Error = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error al crear la operación");
            return StatusCode(500, new { Error = "Error interno del servidor" });
        }
    }

    /// <summary>
    ///     Obtener todas las operaciones
    /// </summary>
    /// <returns>Lista de operaciones</returns>
    [HttpGet]
    public async Task<IActionResult> ObtenerOperaciones()
    {
        try
        {
            var operaciones = await _operacionService.ObtenerTodasLasOperaciones();
            return Ok(operaciones);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error al obtener las operaciones");
            return StatusCode(500, new { Error = "Error interno del servidor" });
        }
    }

    /// <summary>
    ///     Obtener operaciones filtradas
    /// </summary>
    /// <param name="tipoOperacion">Tipo de operación (Importación/Exportación)</param>
    /// <param name="fechaInicio">Fecha de inicio</param>
    /// <param name="fechaFin">Fecha de fin</param>
    /// <param name="pais">País</param>
    /// <returns>Lista de operaciones filtradas</returns>
    [HttpGet("filtradas")]
    public async Task<IActionResult> ObtenerOperacionesFiltradas(
        [FromQuery] string? tipoOperacion = null,
        [FromQuery] DateTime? fechaInicio = null,
        [FromQuery] DateTime? fechaFin = null,
        [FromQuery] string? pais = null)
    {
        try
        {
            var filtro = new FiltroOperacionesDto
            {
                TipoOperacion = tipoOperacion,
                FechaInicio = fechaInicio,
                FechaFin = fechaFin,
                Pais = pais
            };

            var operaciones = await _operacionService.ObtenerOperacionesFiltradas(filtro);
            return Ok(operaciones);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning($"Error de validación en filtros: {ex.Message}");
            return BadRequest(new { Error = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error al obtener las operaciones filtradas");
            return StatusCode(500, new { Error = "Error interno del servidor" });
        }
    }

    /// <summary>
    ///     Obtener estadísticas de operaciones
    /// </summary>
    /// <param name="fechaInicio">Fecha de inicio</param>
    /// <param name="fechaFin">Fecha de fin</param>
    /// <param name="pais">País (opcional)</param>
    /// <returns>Estadísticas de las operaciones</returns>
    [HttpGet("estadisticas")]
    public async Task<IActionResult> ObtenerEstadisticas(
        [FromQuery] DateTime fechaInicio,
        [FromQuery] DateTime fechaFin,
        [FromQuery] string? pais = null)
    {
        try
        {
            if (fechaInicio == default || fechaFin == default)
                return BadRequest(new { Error = "Las fechas de inicio y fin son requeridas" });

            _logger.LogInformation(
                $"Obteniendo estadísticas: FechaInicio={fechaInicio:yyyy-MM-dd}, FechaFin={fechaFin:yyyy-MM-dd}, Pais={pais ?? "NULL"}");

            var estadisticas = await _operacionService.ObtenerEstadisticas(fechaInicio, fechaFin, pais);

            _logger.LogInformation(
                $"Estadísticas obtenidas: Importaciones={estadisticas.TotalImportaciones} (${estadisticas.ValorTotalImportaciones}), Exportaciones={estadisticas.TotalExportaciones} (${estadisticas.ValorTotalExportaciones})");

            return Ok(estadisticas);
        }
        catch (ArgumentException ex)
        {
            _logger.LogWarning($"Error de validación en estadísticas: {ex.Message}");
            return BadRequest(new { Error = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error al obtener las estadísticas para país: {Pais}", pais ?? "Sin país");
            return StatusCode(500,
                new { Error = "No se pudieron obtener las estadísticas. Por favor, intente nuevamente." });
        }
    }

    /// <summary>
    ///     Obtener tipos de operación disponibles
    /// </summary>
    /// <returns>Lista de tipos de operación</returns>
    [HttpGet("tipos")]
    public IActionResult ObtenerTiposOperacion()
    {
        try
        {
            var tipos = new[] { "Importación", "Exportación" };
            return Ok(tipos);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error al obtener los tipos de operación");
            return StatusCode(500, new { Error = "Error interno del servidor" });
        }
    }
}