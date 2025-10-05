using ComercioExterior.Models;
using ComercioExterior.Models.DTOs;

namespace ComercioExterior.Business.Interfaces
{
    public interface IOperacionService
    {
        Task<int> CrearOperacionAsync(OperacionComercioExterior operacion);
        Task<IEnumerable<OperacionComercioExterior>> ObtenerOperacionesFiltradas(FiltroOperacionesDto filtro);
        Task<EstadisticasDto> ObtenerEstadisticas(DateTime fechaInicio, DateTime fechaFin, string? pais = null);
        Task<IEnumerable<OperacionComercioExterior>> ObtenerTodasLasOperaciones();
    }
}