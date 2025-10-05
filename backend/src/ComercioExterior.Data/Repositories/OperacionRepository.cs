using System.Data;
using ComercioExterior.Data.Interfaces;
using ComercioExterior.Models;
using ComercioExterior.Models.DTOs;
using System.Data.SqlClient;

namespace ComercioExterior.Data.Repositories;

public class OperacionRepository : IOperacionRepository
{
    private readonly string _connectionString;

    public OperacionRepository(string connectionString)
    {
        _connectionString = connectionString;
    }

    public async Task<int> InsertarOperacionAsync(OperacionComercioExterior operacion)
    {
        using var connection = new SqlConnection(_connectionString);
        using var command = new SqlCommand("sp_InsertarOperacion", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.AddWithValue("@p_TipoOperacion", operacion.TipoOperacion);
        command.Parameters.AddWithValue("@p_PaisOrigen", operacion.PaisOrigen);
        command.Parameters.AddWithValue("@p_PaisDestino", operacion.PaisDestino);
        command.Parameters.AddWithValue("@p_Producto", operacion.Producto);
        command.Parameters.AddWithValue("@p_ValorUSD", operacion.ValorUSD);
        command.Parameters.AddWithValue("@p_FechaOperacion", operacion.FechaOperacion);

        await connection.OpenAsync();
        var result = await command.ExecuteScalarAsync();

        return Convert.ToInt32(result);
    }

    public async Task<IEnumerable<OperacionComercioExterior>> ObtenerOperacionesPorFiltroAsync(
        FiltroOperacionesDto filtro)
    {
        var operaciones = new List<OperacionComercioExterior>();

        using var connection = new SqlConnection(_connectionString);
        using var command = new SqlCommand("sp_ConsultarOperacionesPorTipoYFecha", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.AddWithValue("@p_TipoOperacion", filtro.TipoOperacion ?? (object)DBNull.Value);
        command.Parameters.AddWithValue("@p_FechaInicio", filtro.FechaInicio ?? (object)DBNull.Value);
        command.Parameters.AddWithValue("@p_FechaFin", filtro.FechaFin ?? (object)DBNull.Value);
        command.Parameters.AddWithValue("@p_Pais", filtro.Pais ?? (object)DBNull.Value);

        await connection.OpenAsync();
        using var reader = await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
            operaciones.Add(new OperacionComercioExterior
            {
                IdOperacion = reader.GetInt32("IdOperacion"),
                TipoOperacion = reader.GetString("TipoOperacion"),
                PaisOrigen = reader.GetString("PaisOrigen"),
                PaisDestino = reader.GetString("PaisDestino"),
                Producto = reader.GetString("Producto"),
                ValorUSD = reader.GetDecimal("ValorUSD"),
                FechaOperacion = reader.GetDateTime("FechaOperacion")
            });

        return operaciones;
    }

    public async Task<EstadisticasDto> ObtenerEstadisticasAsync(DateTime fechaInicio, DateTime fechaFin,
        string? pais = null)
    {
        var estadisticas = new EstadisticasDto();

        using var connection = new SqlConnection(_connectionString);

        // Decidir qué stored procedure usar basado en si hay filtro de país
        var tieneFiltroOais = !string.IsNullOrEmpty(pais) && !string.IsNullOrWhiteSpace(pais);
        var procedureName = tieneFiltroOais ? "sp_ObtenerSociosComerciales" : "sp_ObtenerEstadisticas";

        using var command1 = new SqlCommand(procedureName, connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command1.Parameters.AddWithValue("@p_FechaInicio", fechaInicio);
        command1.Parameters.AddWithValue("@p_FechaFin", fechaFin);

        if (tieneFiltroOais)
            command1.Parameters.AddWithValue("@p_Pais", pais);
        else
            command1.Parameters.AddWithValue("@p_Pais", DBNull.Value);

        await connection.OpenAsync();
        using var reader = await command1.ExecuteReaderAsync();

        // Procesar primer resultado (estadísticas por tipo)
        while (await reader.ReadAsync())
        {
            var tipo = reader.GetString("TipoOperacion");
            var cantidad = reader.IsDBNull("TotalOperaciones") ? 0 : reader.GetInt32("TotalOperaciones");
            var valor = reader.IsDBNull("ValorTotal") ? 0 : reader.GetDecimal("ValorTotal");

            if (tipo.Equals("Importación", StringComparison.OrdinalIgnoreCase))
            {
                estadisticas.TotalImportaciones = cantidad;
                estadisticas.ValorTotalImportaciones = valor;
            }
            else if (tipo.Equals("Exportación", StringComparison.OrdinalIgnoreCase))
            {
                estadisticas.TotalExportaciones = cantidad;
                estadisticas.ValorTotalExportaciones = valor;
            }
        }

        // Procesar segundo resultado (estadísticas por país o socios comerciales)
        // Si no hay segundo result set (país sin operaciones), simplemente se retorna estadísticas generales
        if (await reader.NextResultAsync())
        {
            while (await reader.ReadAsync())
                // Verificar que haya datos antes de intentar leerlos
                if (!reader.IsDBNull("Pais"))
                {
                    var paisDto = new OperacionPorPaisDto
                    {
                        Pais = reader.GetString("Pais"),
                        Cantidad = reader.GetInt32("TotalOperaciones"),
                        ValorTotal = reader.GetDecimal("ValorTotal")
                    };

                    // Si se usa el procedimiento de socios comerciales, agregar información detallada
                    if (tieneFiltroOais)
                        try
                        {
                            paisDto.CantidadImportaciones = reader.IsDBNull("CantidadImportaciones")
                                ? 0
                                : reader.GetInt32("CantidadImportaciones");
                            paisDto.CantidadExportaciones = reader.IsDBNull("CantidadExportaciones")
                                ? 0
                                : reader.GetInt32("CantidadExportaciones");
                            paisDto.ValorImportaciones = reader.IsDBNull("ValorImportaciones")
                                ? 0
                                : reader.GetDecimal("ValorImportaciones");
                            paisDto.ValorExportaciones = reader.IsDBNull("ValorExportaciones")
                                ? 0
                                : reader.GetDecimal("ValorExportaciones");
                            paisDto.BalanceComercial = reader.IsDBNull("BalanceComercial")
                                ? 0
                                : reader.GetDecimal("BalanceComercial");
                        }
                        catch (Exception)
                        {
                        }

                    estadisticas.OperacionesPorPais.Add(paisDto);
                }
        }
        else
        {
            estadisticas.OperacionesPorPais.Clear();
        }

        return estadisticas;
    }

    public async Task<IEnumerable<OperacionComercioExterior>> ObtenerTodasLasOperacionesAsync()
    {
        var operaciones = new List<OperacionComercioExterior>();

        using var connection = new SqlConnection(_connectionString);
        using var command =
            new SqlCommand(
                "SELECT IdOperacion, TipoOperacion, PaisOrigen, PaisDestino, Producto, ValorUSD, FechaOperacion FROM OperacionesComercioExterior ORDER BY FechaOperacion DESC",
                connection);

        await connection.OpenAsync();
        using var reader = await command.ExecuteReaderAsync();

        while (await reader.ReadAsync())
            operaciones.Add(new OperacionComercioExterior
            {
                IdOperacion = reader.GetInt32("IdOperacion"),
                TipoOperacion = reader.GetString("TipoOperacion"),
                PaisOrigen = reader.GetString("PaisOrigen"),
                PaisDestino = reader.GetString("PaisDestino"),
                Producto = reader.GetString("Producto"),
                ValorUSD = reader.GetDecimal("ValorUSD"),
                FechaOperacion = reader.GetDateTime("FechaOperacion")
            });

        return operaciones;
    }
}