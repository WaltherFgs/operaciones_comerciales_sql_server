namespace ComercioExterior.Models.DTOs;

public class EstadisticasDto
{
    public int TotalImportaciones { get; set; }
    public int TotalExportaciones { get; set; }
    public decimal ValorTotalImportaciones { get; set; }
    public decimal ValorTotalExportaciones { get; set; }
    public List<OperacionPorPaisDto> OperacionesPorPais { get; set; } = new();
}

public class OperacionPorPaisDto
{
    public string Pais { get; set; } = string.Empty;
    public int Cantidad { get; set; }
    public decimal ValorTotal { get; set; }
    public int CantidadImportaciones { get; set; }
    public int CantidadExportaciones { get; set; }
    public decimal ValorImportaciones { get; set; }
    public decimal ValorExportaciones { get; set; }
    public decimal BalanceComercial { get; set; } // Exportaciones - Importaciones
}