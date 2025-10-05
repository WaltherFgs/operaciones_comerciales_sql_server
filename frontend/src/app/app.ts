import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { provideHttpClient } from '@angular/common/http';
import { RegistroOperacionComponent } from './components/registro-operacion.component';
import { ListaOperacionesComponent } from './components/lista-operaciones.component';
import { EstadisticasComponent } from './components/estadisticas.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RegistroOperacionComponent,
    ListaOperacionesComponent,
    EstadisticasComponent
  ],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('Sistema de Comercio Exterior');
  protected readonly seccionActiva = signal<'registro' | 'consulta' | 'estadisticas'>('registro');
  protected readonly sidebarAbierto = signal(false);
  
  cambiarSeccion(seccion: 'registro' | 'consulta' | 'estadisticas'): void {
    this.seccionActiva.set(seccion);
    // Close sidebar on mobile when section changes
    this.sidebarAbierto.set(false);
  }
  
  toggleSidebar(): void {
    this.sidebarAbierto.set(!this.sidebarAbierto());
  }
}
