-- =============================================
-- CREACIÓN DE TABLAS PARA COMERCIO EXTERIOR - SQL SERVER

-- Crear la base de datos si no existe
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'ComercioExteriorDB')
BEGIN
    CREATE DATABASE ComercioExteriorDB;
END
GO

USE ComercioExteriorDB;
GO

-- =============================================
-- Tabla: OperacionesComercioExterior
-- =============================================
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='OperacionesComercioExterior' AND xtype='U')
BEGIN
    CREATE TABLE OperacionesComercioExterior (
        IdOperacion INT IDENTITY(1,1) PRIMARY KEY,
        TipoOperacion NVARCHAR(20) NOT NULL,
        PaisOrigen NVARCHAR(100) NOT NULL,
        PaisDestino NVARCHAR(100) NOT NULL,
        Producto NVARCHAR(200) NOT NULL,
        ValorUSD DECIMAL(18, 2) NOT NULL,
        FechaOperacion DATETIME2 NOT NULL,
        FechaCreacion DATETIME2 NOT NULL DEFAULT GETDATE(),
        
        INDEX idx_tipo_operacion (TipoOperacion),
        INDEX idx_fecha_operacion (FechaOperacion),
        INDEX idx_pais_origen (PaisOrigen),
        INDEX idx_pais_destino (PaisDestino)
    );
END
GO

PRINT 'Tabla OperacionesComercioExterior creada exitosamente en SQL Server';