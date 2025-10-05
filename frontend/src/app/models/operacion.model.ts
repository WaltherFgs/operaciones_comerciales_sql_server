export interface OperacionComercioExterior {
  idOperacion?: number;
  tipoOperacion: string;
  paisOrigen: string;
  paisDestino: string;
  producto: string;
  valorUSD: number;
  fechaOperacion: string;
  fechaCreacion?: string;
}

export interface FiltroOperaciones {
  tipoOperacion?: string;
  fechaInicio?: string;
  fechaFin?: string;
  pais?: string;
}

export interface EstadisticasDto {
  totalImportaciones: number;
  totalExportaciones: number;
  valorTotalImportaciones: number;
  valorTotalExportaciones: number;
  operacionesPorPais: OperacionPorPais[];
}

export interface OperacionPorPais {
  pais: string;
  cantidad: number;
  valorTotal: number;
  cantidadImportaciones?: number;
  cantidadExportaciones?: number;
  valorImportaciones?: number;
  valorExportaciones?: number;
  balanceComercial?: number; // Exportaciones - Importaciones
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}