using ComercioExterior.Business.Interfaces;
using ComercioExterior.Data.Interfaces;
using ComercioExterior.Models;
using ComercioExterior.Models.DTOs;

namespace ComercioExterior.Business.Services;

public class OperacionService : IOperacionService
{
    private readonly IOperacionRepository _operacionRepository;

    public OperacionService(IOperacionRepository operacionRepository)
    {
        _operacionRepository = operacionRepository;
    }

    public async Task<int> CrearOperacionAsync(OperacionComercioExterior operacion)
    {
        // Validaciones de negocio
        ValidarOperacion(operacion);

        // Normalizar datos
        operacion.TipoOperacion = NormalizarTipoOperacion(operacion.TipoOperacion);
        operacion.PaisOrigen = operacion.PaisOrigen.Trim();
        operacion.PaisDestino = operacion.PaisDestino.Trim();
        operacion.Producto = operacion.Producto.Trim();

        // Validar reglas de negocio específicas
        ValidarReglasDenegocio(operacion);

        return await _operacionRepository.InsertarOperacionAsync(operacion);
    }

    public async Task<IEnumerable<OperacionComercioExterior>> ObtenerOperacionesFiltradas(FiltroOperacionesDto filtro)
    {
        // Validar filtros
        ValidarFiltros(filtro);

        return await _operacionRepository.ObtenerOperacionesPorFiltroAsync(filtro);
    }

    public async Task<EstadisticasDto> ObtenerEstadisticas(DateTime fechaInicio, DateTime fechaFin, string? pais = null)
    {
        // Validar rango de fechas
        if (fechaInicio > fechaFin)
            throw new ArgumentException("La fecha de inicio no puede ser mayor a la fecha de fin");

        if (fechaFin > DateTime.Now) fechaFin = DateTime.Now;

        return await _operacionRepository.ObtenerEstadisticasAsync(fechaInicio, fechaFin, pais);
    }

    public async Task<IEnumerable<OperacionComercioExterior>> ObtenerTodasLasOperaciones()
    {
        return await _operacionRepository.ObtenerTodasLasOperacionesAsync();
    }

    #region Métodos de Validación

    private void ValidarOperacion(OperacionComercioExterior operacion)
    {
        if (operacion == null)
            throw new ArgumentNullException(nameof(operacion));

        if (string.IsNullOrWhiteSpace(operacion.TipoOperacion))
            throw new ArgumentException("El tipo de operación es requerido");

        if (string.IsNullOrWhiteSpace(operacion.PaisOrigen))
            throw new ArgumentException("El país de origen es requerido");

        if (string.IsNullOrWhiteSpace(operacion.PaisDestino))
            throw new ArgumentException("El país de destino es requerido");

        if (string.IsNullOrWhiteSpace(operacion.Producto))
            throw new ArgumentException("El producto es requerido");

        if (operacion.ValorUSD <= 0)
            throw new ArgumentException("El valor USD debe ser mayor a 0");

        if (operacion.FechaOperacion > DateTime.Now)
            throw new ArgumentException("La fecha de operación no puede ser futura");

        if (operacion.FechaOperacion < new DateTime(1900, 1, 1))
            throw new ArgumentException("La fecha de operación no es válida");
    }

    private string NormalizarTipoOperacion(string tipoOperacion)
    {
        var tipo = tipoOperacion.Trim().ToLowerInvariant();

        return tipo switch
        {
            "importacion" or "import" or "imp" => "Importación",
            "exportacion" or "export" or "exp" => "Exportación",
            _ when tipo.Contains("import") => "Importación",
            _ when tipo.Contains("export") => "Exportación",
            _ => throw new ArgumentException(
                $"Tipo de operación no válido: {tipoOperacion}. Debe ser 'Importación' o 'Exportación'")
        };
    }

    private void ValidarReglasDenegocio(OperacionComercioExterior operacion)
    {
        // Validar que países sean diferentes para ciertas operaciones
        if (operacion.PaisOrigen.Equals(operacion.PaisDestino, StringComparison.OrdinalIgnoreCase))
            throw new ArgumentException("El país de origen y destino no pueden ser iguales");

        // Validar valores mínimos según el tipo de operación
        if (operacion.TipoOperacion == "Exportación" && operacion.ValorUSD < 100)
            throw new ArgumentException("El valor mínimo para exportaciones es de $100 USD");

        if (operacion.TipoOperacion == "Importación" && operacion.ValorUSD < 50)
            throw new ArgumentException("El valor mínimo para importaciones es de $50 USD");

        // Validar productos restringidos (ejemplo de regla de negocio)
        var productosRestringidos = new[] { "armas", "drogas", "contrabando" };
        if (productosRestringidos.Any(p => operacion.Producto.ToLowerInvariant().Contains(p)))
            throw new ArgumentException("El producto especificado está restringido");
    }

    private void ValidarFiltros(FiltroOperacionesDto filtro)
    {
        if (filtro.FechaInicio.HasValue && filtro.FechaFin.HasValue)
            if (filtro.FechaInicio > filtro.FechaFin)
                throw new ArgumentException("La fecha de inicio no puede ser mayor a la fecha de fin");

        if (!string.IsNullOrEmpty(filtro.TipoOperacion))
        {
            var tiposValidos = new[] { "Importación", "Exportación" };
            if (!tiposValidos.Contains(filtro.TipoOperacion))
                throw new ArgumentException("Tipo de operación no válido");
        }
    }

    #endregion
}