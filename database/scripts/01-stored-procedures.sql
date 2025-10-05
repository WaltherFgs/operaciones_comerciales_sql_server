-- =============================================
-- STORED PROCEDURES PARA COMERCIO EXTERIOR - SQL SERVER

USE ComercioExteriorDB;
GO

-- =============================================
-- Procedimiento: Insertar Nueva Operación
-- =============================================
IF OBJECT_ID('sp_InsertarOperacion', 'P') IS NOT NULL
    DROP PROCEDURE sp_InsertarOperacion;
GO

CREATE PROCEDURE sp_InsertarOperacion(
    @p_TipoOperacion NVARCHAR(20),
    @p_PaisOrigen NVARCHAR(100),
    @p_PaisDestino NVARCHAR(100),
    @p_Producto NVARCHAR(200),
    @p_ValorUSD DECIMAL(18,2),
    @p_FechaOperacion DATETIME2
)
AS
BEGIN
    SET NOCOUNT ON;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        INSERT INTO OperacionesComercioExterior 
        (TipoOperacion, PaisOrigen, PaisDestino, Producto, ValorUSD, FechaOperacion, FechaCreacion)
        VALUES 
        (@p_TipoOperacion, @p_PaisOrigen, @p_PaisDestino, @p_Producto, @p_ValorUSD, @p_FechaOperacion, GETDATE());
        
        DECLARE @v_IdOperacion INT = SCOPE_IDENTITY();
        
        COMMIT TRANSACTION;
        
        SELECT @v_IdOperacion as IdOperacion;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;
            
        THROW;
    END CATCH;
END
GO

-- =============================================
-- Procedimiento: Consultar Operaciones con Filtros
-- =============================================
IF OBJECT_ID('sp_ConsultarOperacionesPorTipoYFecha', 'P') IS NOT NULL
    DROP PROCEDURE sp_ConsultarOperacionesPorTipoYFecha;
GO

CREATE PROCEDURE sp_ConsultarOperacionesPorTipoYFecha(
    @p_TipoOperacion NVARCHAR(20) = NULL,
    @p_FechaInicio DATETIME2 = NULL,
    @p_FechaFin DATETIME2 = NULL,
    @p_Pais NVARCHAR(100) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT 
        IdOperacion,
        TipoOperacion,
        PaisOrigen,
        PaisDestino,
        Producto,
        ValorUSD,
        FechaOperacion,
        FechaCreacion
    FROM OperacionesComercioExterior
    WHERE 
        (@p_TipoOperacion IS NULL OR @p_TipoOperacion = '' OR TipoOperacion = @p_TipoOperacion)
        AND (@p_FechaInicio IS NULL OR FechaOperacion >= @p_FechaInicio)
        AND (@p_FechaFin IS NULL OR FechaOperacion <= @p_FechaFin)
        AND (@p_Pais IS NULL OR @p_Pais = '' OR PaisOrigen = @p_Pais OR PaisDestino = @p_Pais)
    ORDER BY FechaOperacion DESC;
END
GO

-- =============================================
-- Procedimiento: Obtener Estadísticas con Filtros
-- =============================================
IF OBJECT_ID('sp_ObtenerEstadisticas', 'P') IS NOT NULL
    DROP PROCEDURE sp_ObtenerEstadisticas;
GO

CREATE PROCEDURE sp_ObtenerEstadisticas(
    @p_FechaInicio DATETIME2,
    @p_FechaFin DATETIME2,
    @p_Pais NVARCHAR(100) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;
    
    -- Estadísticas generales por tipo (primer resultado)
    SELECT 
        'Resumen' as TipoConsulta,
        TipoOperacion,
        COUNT(*) as TotalOperaciones,
        SUM(ValorUSD) as ValorTotal,
        AVG(ValorUSD) as ValorPromedio,
        MIN(ValorUSD) as ValorMinimo,
        MAX(ValorUSD) as ValorMaximo
    FROM OperacionesComercioExterior
    WHERE FechaOperacion BETWEEN @p_FechaInicio AND @p_FechaFin
        AND (@p_Pais IS NULL OR @p_Pais = '' OR 
             PaisOrigen = @p_Pais OR 
             PaisDestino = @p_Pais)
    GROUP BY TipoOperacion;
    
    -- Estadísticas por país (segundo resultado)
    SELECT 
        'TopPaises' as TipoConsulta,
        CASE 
            WHEN TipoOperacion = 'Importación' THEN PaisOrigen
            ELSE PaisDestino
        END as Pais,
        COUNT(*) as TotalOperaciones,
        SUM(ValorUSD) as ValorTotal
    FROM OperacionesComercioExterior
    WHERE FechaOperacion BETWEEN @p_FechaInicio AND @p_FechaFin
        AND (@p_Pais IS NULL OR @p_Pais = '' OR 
             PaisOrigen = @p_Pais OR 
             PaisDestino = @p_Pais)
    GROUP BY 
        CASE 
            WHEN TipoOperacion = 'Importación' THEN PaisOrigen
            ELSE PaisDestino
        END
    ORDER BY ValorTotal DESC;
END
GO

-- =============================================
-- Procedimiento: Obtener Tipos de Operación
-- =============================================
IF OBJECT_ID('sp_ObtenerTiposOperacion', 'P') IS NOT NULL
    DROP PROCEDURE sp_ObtenerTiposOperacion;
GO

CREATE PROCEDURE sp_ObtenerTiposOperacion
AS
BEGIN
    SET NOCOUNT ON;
    
    SELECT DISTINCT TipoOperacion
    FROM OperacionesComercioExterior
    ORDER BY TipoOperacion;
END
GO

-- =============================================
-- Procedimiento: Obtener Socios Comerciales con Balance Comercial
-- =============================================
IF OBJECT_ID('sp_ObtenerSociosComerciales', 'P') IS NOT NULL
    DROP PROCEDURE sp_ObtenerSociosComerciales;
GO

CREATE PROCEDURE sp_ObtenerSociosComerciales(
    @p_FechaInicio DATETIME2, 
    @p_FechaFin DATETIME2,
    @p_Pais NVARCHAR(100) = NULL
)
AS
BEGIN
    SET NOCOUNT ON;

    -- Resumen general
    SELECT 
        'Resumen' AS TipoConsulta,
        'Exportación' AS TipoOperacion,
        COUNT(*) AS TotalOperaciones,
        SUM(ValorUSD) AS ValorTotal,
        MIN(ValorUSD) AS ValorMinimo,
        MAX(ValorUSD) AS ValorMaximo
    FROM OperacionesComercioExterior
    WHERE FechaOperacion BETWEEN @p_FechaInicio AND @p_FechaFin
      AND PaisOrigen = @p_Pais
    
    UNION ALL
    
    SELECT 
        'Resumen' AS TipoConsulta,
        'Importación' AS TipoOperacion,
        COUNT(*) AS TotalOperaciones,
        SUM(ValorUSD) AS ValorTotal,
        MIN(ValorUSD) AS ValorMinimo,
        MAX(ValorUSD) AS ValorMaximo
    FROM OperacionesComercioExterior
    WHERE FechaOperacion BETWEEN @p_FechaInicio AND @p_FechaFin
      AND PaisDestino = @p_Pais;


    -- Socios comerciales con balance comercial neto
    SELECT 
        'SociosComerciales' AS TipoConsulta,
        s.SocioComercial AS Pais,
        SUM(s.TotalOperaciones) AS TotalOperaciones,
        SUM(s.ValorTotal) AS ValorTotal,
        
        SUM(CASE WHEN s.TipoOperacion = 'Importación' THEN s.TotalOperaciones ELSE 0 END) AS CantidadImportaciones,
        SUM(CASE WHEN s.TipoOperacion = 'Exportación' THEN s.TotalOperaciones ELSE 0 END) AS CantidadExportaciones,
        
        SUM(CASE WHEN s.TipoOperacion = 'Importación' THEN s.ValorTotal ELSE 0 END) AS ValorImportaciones,
        SUM(CASE WHEN s.TipoOperacion = 'Exportación' THEN s.ValorTotal ELSE 0 END) AS ValorExportaciones,
        
        -- Balance comercial neto (Exportaciones - Importaciones)
        SUM(CASE WHEN s.TipoOperacion = 'Exportación' THEN s.ValorTotal ELSE 0 END) -
        SUM(CASE WHEN s.TipoOperacion = 'Importación' THEN s.ValorTotal ELSE 0 END)
        AS BalanceComercial
        
    FROM (
        -- El país fue ORIGEN → realizó una **Exportación** hacia el socio
        SELECT 
            PaisDestino AS SocioComercial,
            'Exportación' AS TipoOperacion,
            COUNT(*) AS TotalOperaciones,
            SUM(ValorUSD) AS ValorTotal
        FROM OperacionesComercioExterior
        WHERE FechaOperacion BETWEEN @p_FechaInicio AND @p_FechaFin
          AND PaisOrigen = @p_Pais
        GROUP BY PaisDestino

        UNION ALL

        -- El país fue DESTINO → realizó una **Importación** desde el socio
        SELECT 
            PaisOrigen AS SocioComercial,
            'Importación' AS TipoOperacion,
            COUNT(*) AS TotalOperaciones,
            SUM(ValorUSD) AS ValorTotal
        FROM OperacionesComercioExterior
        WHERE FechaOperacion BETWEEN @p_FechaInicio AND @p_FechaFin
          AND PaisDestino = @p_Pais
        GROUP BY PaisOrigen
    ) AS s
    GROUP BY s.SocioComercial
    ORDER BY BalanceComercial DESC;
END
GO

PRINT 'Stored Procedures creados exitosamente en SQL Server:';
PRINT '- sp_InsertarOperacion: Inserta nueva operación';
PRINT '- sp_ConsultarOperacionesPorTipoYFecha: Consulta con filtros (incluye país)';
PRINT '- sp_ObtenerEstadisticas: Estadísticas con filtros (incluye país)';
PRINT '- sp_ObtenerTiposOperacion: Obtiene tipos de operación disponibles';
PRINT '- sp_ObtenerSociosComerciales: Análisis de socios comerciales con balance comercial';