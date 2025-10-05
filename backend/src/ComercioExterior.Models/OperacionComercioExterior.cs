using System.ComponentModel.DataAnnotations;

namespace ComercioExterior.Models
{
    public class OperacionComercioExterior
    {
        public int IdOperacion { get; set; }
        
        [Required(ErrorMessage = "El tipo de operación es requerido")]
        [StringLength(20, ErrorMessage = "El tipo de operación no puede exceder 20 caracteres")]
        public string TipoOperacion { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "El país de origen es requerido")]
        [StringLength(100, ErrorMessage = "El país de origen no puede exceder 100 caracteres")]
        public string PaisOrigen { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "El país de destino es requerido")]
        [StringLength(100, ErrorMessage = "El país de destino no puede exceder 100 caracteres")]
        public string PaisDestino { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "El producto es requerido")]
        [StringLength(255, ErrorMessage = "El producto no puede exceder 255 caracteres")]
        public string Producto { get; set; } = string.Empty;
        
        [Required(ErrorMessage = "El valor USD es requerido")]
        [Range(0.01, double.MaxValue, ErrorMessage = "El valor USD debe ser mayor a 0")]
        public decimal ValorUSD { get; set; }
        
        [Required(ErrorMessage = "La fecha de operación es requerida")]
        public DateTime FechaOperacion { get; set; }
    }
}