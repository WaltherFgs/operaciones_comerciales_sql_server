using ComercioExterior.Models;
using ComercioExterior.Models.DTOs;

namespace ComercioExterior.Data.Interfaces
{
    public interface IOperacionRepository
    {
        Task<int> InsertarOperacionAsync(OperacionComercioExterior operacion);
        Task<IEnumerable<OperacionComercioExterior>> ObtenerOperacionesPorFiltroAsync(FiltroOperacionesDto filtro);
        Task<EstadisticasDto> ObtenerEstadisticasAsync(DateTime fechaInicio, DateTime fechaFin, string? pais = null);
        Task<IEnumerable<OperacionComercioExterior>> ObtenerTodasLasOperacionesAsync();
    }
}