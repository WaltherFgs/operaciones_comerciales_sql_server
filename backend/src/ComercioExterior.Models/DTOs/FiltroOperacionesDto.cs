namespace ComercioExterior.Models.DTOs
{
    public class FiltroOperacionesDto
    {
        public string? TipoOperacion { get; set; }
        public DateTime? FechaInicio { get; set; }
        public DateTime? FechaFin { get; set; }
        public string? Pais { get; set; }
    }
}