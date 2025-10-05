-- =============================================
-- DATOS DE PRUEBA PARA COMERCIO EXTERIOR - SQL SERVER

USE ComercioExteriorDB;
GO

-- Limpiar datos existentes
IF EXISTS (SELECT * FROM sysobjects WHERE name='OperacionesComercioExterior' AND xtype='U')
BEGIN
    DELETE FROM OperacionesComercioExterior;
    -- Reiniciar el contador de identidad
    DBCC CHECKIDENT ('OperacionesComercioExterior', RESEED, 0);
END
GO

-- =============================================
-- INSERTANDO 50 REGISTROS DE PRUEBA GLOBALES
-- =============================================

-- COMERCIO ENTRE DIFERENTES PAÍSES (50 registros)
INSERT INTO OperacionesComercioExterior (TipoOperacion, PaisOrigen, PaisDestino, Producto, ValorUSD, FechaOperacion, FechaCreacion) VALUES
-- Estados Unidos
('Exportación', 'Estados Unidos', 'México', 'Tecnología', 85000.00, '2024-01-05', GETDATE()),
('Importación', 'China', 'Estados Unidos', 'Electrónicos', 65000.00, '2024-01-08', GETDATE()),
('Exportación', 'Estados Unidos', 'Canadá', 'Maquinaria', 75000.00, '2024-01-12', GETDATE()),
('Importación', 'Japón', 'Estados Unidos', 'Automóviles', 95000.00, '2024-01-15', GETDATE()),

-- China
('Exportación', 'China', 'Alemania', 'Textiles', 45000.00, '2024-01-18', GETDATE()),
('Exportación', 'China', 'Reino Unido', 'Manufacturas', 38000.00, '2024-01-22', GETDATE()),
('Importación', 'Australia', 'China', 'Minerales', 120000.00, '2024-01-25', GETDATE()),
('Exportación', 'China', 'Brasil', 'Productos Industriales', 52000.00, '2024-01-28', GETDATE()),

-- Alemania
('Exportación', 'Alemania', 'Francia', 'Automóviles', 98000.00, '2024-02-02', GETDATE()),
('Exportación', 'Alemania', 'Italia', 'Maquinaria', 67000.00, '2024-02-05', GETDATE()),
('Importación', 'Noruega', 'Alemania', 'Petróleo', 89000.00, '2024-02-08', GETDATE()),
('Exportación', 'Alemania', 'Polonia', 'Químicos', 43000.00, '2024-02-12', GETDATE()),

-- Japón
('Exportación', 'Japón', 'Corea del Sur', 'Tecnología', 78000.00, '2024-02-15', GETDATE()),
('Exportación', 'Japón', 'Tailandia', 'Electrónicos', 56000.00, '2024-02-18', GETDATE()),
('Importación', 'Indonesia', 'Japón', 'Recursos Naturales', 71000.00, '2024-02-22', GETDATE()),
('Exportación', 'Japón', 'India', 'Maquinaria', 84000.00, '2024-02-25', GETDATE()),

-- Reino Unido
('Exportación', 'Reino Unido', 'España', 'Servicios Financieros', 92000.00, '2024-03-01', GETDATE()),
('Importación', 'Países Bajos', 'Reino Unido', 'Productos Agrícolas', 34000.00, '2024-03-05', GETDATE()),
('Exportación', 'Reino Unido', 'Irlanda', 'Tecnología', 48000.00, '2024-03-08', GETDATE()),
('Importación', 'Francia', 'Reino Unido', 'Vinos', 29000.00, '2024-03-12', GETDATE()),

-- Francia
('Exportación', 'Francia', 'Bélgica', 'Productos de Lujo', 76000.00, '2024-03-15', GETDATE()),
('Exportación', 'Francia', 'Suiza', 'Cosméticos', 58000.00, '2024-03-18', GETDATE()),
('Importación', 'Marruecos', 'Francia', 'Productos Agrícolas', 31000.00, '2024-03-22', GETDATE()),
('Exportación', 'Francia', 'Argelia', 'Manufacturas', 42000.00, '2024-03-25', GETDATE()),

-- Brasil
('Exportación', 'Brasil', 'Argentina', 'Productos Agrícolas', 63000.00, '2024-03-28', GETDATE()),
('Exportación', 'Brasil', 'Chile', 'Minerales', 87000.00, '2024-04-01', GETDATE()),
('Importación', 'Venezuela', 'Brasil', 'Petróleo', 95000.00, '2024-04-05', GETDATE()),
('Exportación', 'Brasil', 'Uruguay', 'Alimentos', 38000.00, '2024-04-08', GETDATE()),

-- India
('Exportación', 'India', 'Bangladés', 'Textiles', 45000.00, '2024-04-12', GETDATE()),
('Exportación', 'India', 'Sri Lanka', 'Tecnología', 52000.00, '2024-04-15', GETDATE()),
('Importación', 'Emiratos Árabes Unidos', 'India', 'Petróleo', 125000.00, '2024-04-18', GETDATE()),
('Exportación', 'India', 'Singapur', 'Software', 73000.00, '2024-04-22', GETDATE()),

-- Canadá
('Exportación', 'Canadá', 'México', 'Recursos Naturales', 89000.00, '2024-04-25', GETDATE()),
('Importación', 'Estados Unidos', 'Canadá', 'Productos Manufacturados', 67000.00, '2024-04-28', GETDATE()),
('Exportación', 'Canadá', 'Reino Unido', 'Minerales', 91000.00, '2024-05-02', GETDATE()),
('Exportación', 'Canadá', 'Japón', 'Productos Forestales', 54000.00, '2024-05-05', GETDATE()),

-- Australia
('Exportación', 'Australia', 'China', 'Minerales', 135000.00, '2024-05-08', GETDATE()),
('Exportación', 'Australia', 'Japón', 'Carne', 78000.00, '2024-05-12', GETDATE()),
('Importación', 'Indonesia', 'Australia', 'Productos Agrícolas', 42000.00, '2024-05-15', GETDATE()),
('Exportación', 'Australia', 'Corea del Sur', 'Carbón', 98000.00, '2024-05-18', GETDATE()),

-- México
('Exportación', 'México', 'Estados Unidos', 'Productos Manufacturados', 72000.00, '2024-05-22', GETDATE()),
('Exportación', 'México', 'Canadá', 'Alimentos', 48000.00, '2024-05-25', GETDATE()),
('Importación', 'China', 'México', 'Electrónicos', 58000.00, '2024-05-28', GETDATE()),
('Exportación', 'México', 'Guatemala', 'Productos Industriales', 35000.00, '2024-06-01', GETDATE()),

-- Comercio Asiático
('Exportación', 'Corea del Sur', 'Vietnam', 'Tecnología', 67000.00, '2024-06-05', GETDATE()),
('Importación', 'Malasia', 'Singapur', 'Productos Químicos', 43000.00, '2024-06-08', GETDATE()),
('Exportación', 'Tailandia', 'Filipinas', 'Alimentos', 36000.00, '2024-06-12', GETDATE()),
('Importación', 'China', 'Vietnam', 'Textiles', 41000.00, '2024-06-15', GETDATE()),

-- Comercio Europeo
('Exportación', 'Italia', 'España', 'Productos de Lujo', 84000.00, '2024-06-18', GETDATE()),
('Importación', 'Alemania', 'Polonia', 'Productos Manufacturados', 52000.00, '2024-06-22', GETDATE());
GO

-- Verificar inserción
SELECT 
    TipoOperacion,
    COUNT(*) as Cantidad,
    SUM(ValorUSD) as ValorTotal,
    AVG(ValorUSD) as ValorPromedio
FROM OperacionesComercioExterior 
GROUP BY TipoOperacion;
GO

-- Verificar distribución por países
SELECT 
    CASE 
        WHEN TipoOperacion = 'Importación' THEN PaisOrigen
        ELSE PaisDestino
    END as Pais,
    COUNT(*) as TotalOperaciones
FROM OperacionesComercioExterior
GROUP BY 
    CASE 
        WHEN TipoOperacion = 'Importación' THEN PaisOrigen
        ELSE PaisDestino
    END
ORDER BY TotalOperaciones DESC
OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY;
GO

PRINT 'Datos de prueba globales insertados exitosamente en SQL Server:';
PRINT '- Total registros: 50';
PRINT '- Comercio internacional diversificado';
PRINT '- Países representados: Estados Unidos, China, Alemania, Japón, Reino Unido, Francia, Brasil, India, Canadá, Australia, México y más';
PRINT '- Rango de fechas: Enero 2024 - Junio 2024';