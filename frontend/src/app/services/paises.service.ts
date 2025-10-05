import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, catchError, of } from 'rxjs';

export interface Pais {
  translations: {
    spa: {
      official: string;
      common: string;
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class PaisesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://restcountries.com/v3.1';

  obtenerTodosLosPaises(): Observable<Pais[]> {
    return this.http.get<Pais[]>(`${this.apiUrl}/all?fields=translations`)
      .pipe(
        map(paises => {
          return paises          
           
        }),
       catchError(error => {
          console.error('Error al obtener los países:', error);
          return of([]);
        })
      );
  }

  obtenerPaisesPrincipales(): Observable<Pais[]> {   
    return this.obtenerTodosLosPaises();
  }
}