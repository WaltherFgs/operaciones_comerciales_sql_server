import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { 
  OperacionComercioExterior, 
  FiltroOperaciones, 
  EstadisticasDto,
  ApiResponse 
} from '../models/operacion.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class OperacionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/operaciones`;


  crearOperacion(operacion: OperacionComercioExterior): Observable<ApiResponse<{ id: number; message: string }>> {
    return this.http.post<ApiResponse<{ id: number; message: string }>>(this.baseUrl, operacion);
  }

  obtenerOperaciones(): Observable<OperacionComercioExterior[]> {
    return this.http.get<OperacionComercioExterior[]>(this.baseUrl);    
  }

  obtenerOperacionesFiltradas(filtro: FiltroOperaciones): Observable<OperacionComercioExterior[]> {
    let params = new HttpParams();
    
    if (filtro.tipoOperacion) {
      params = params.set('tipoOperacion', filtro.tipoOperacion);
    }
    if (filtro.fechaInicio) {
      params = params.set('fechaInicio', filtro.fechaInicio);
    }
    if (filtro.fechaFin) {
      params = params.set('fechaFin', filtro.fechaFin);
    }
    if (filtro.pais) {
      params = params.set('pais', filtro.pais);
    }

    return this.http.get<OperacionComercioExterior[]>(`${this.baseUrl}/filtradas`, { params });
  }

  // Obtener estadísticas
  obtenerEstadisticas(fechaInicio: string, fechaFin: string, pais?: string): Observable<EstadisticasDto> {
    let params = new HttpParams()
      .set('fechaInicio', fechaInicio)
      .set('fechaFin', fechaFin);
    
    if (pais) {
      params = params.set('pais', pais);
    }

    return this.http.get<EstadisticasDto>(`${this.baseUrl}/estadisticas`, { params });
  }

  // Obtener tipos de operación
  obtenerTiposOperacion(): Observable<string[]> {
    return this.http.get<string[]>(`${this.baseUrl}/tipos`);
  }
}