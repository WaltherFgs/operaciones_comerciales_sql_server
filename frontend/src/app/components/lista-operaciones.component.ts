import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OperacionService } from '../services/operacion.service';
import { OperacionComercioExterior, FiltroOperaciones } from '../models/operacion.model';

@Component({
  selector: 'app-lista-operaciones',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './lista-operaciones.component.html',
  styles: [`
    .card {
      background: white;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
    }
    
    .card-header {
      background: linear-gradient(135deg, #2c3e50, #3498db);
      color: white;
      padding: 1.5rem;
      border-radius: 10px 10px 0 0;
    }
    
    .card-header h2 {
      margin: 0;
      font-weight: 500;
    }
    
    .card-body {
      padding: 2rem;
    }
    
    .filtros-container {
      background: #f8f9fa;
      padding: 1.5rem;
      border-radius: 5px;
      margin-bottom: 2rem;
    }
    
    .filtros-form {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      align-items: end;
    }
    
    .filtro-group {
      display: flex;
      flex-direction: column;
    }
    
    .filtro-group label {
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #555;
    }
    
    .filtro-actions {
      display: flex;
      gap: 0.5rem;
    }
    
    .form-control {
      padding: 0.5rem;
      border: 2px solid #ddd;
      border-radius: 5px;
      font-size: 0.9rem;
    }
    
    .form-control:focus {
      outline: none;
      border-color: #3498db;
    }
    
    .btn {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 5px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      white-space: nowrap;
    }
    
    .btn-primary {
      background: #3498db;
      color: white;
    }
    
    .btn-primary:hover {
      background: #2980b9;
    }
    
    .btn-secondary {
      background: #95a5a6;
      color: white;
    }
    
    .btn-secondary:hover {
      background: #7f8c8d;
    }
    
    .tabla-container {
      margin-top: 1rem;
    }
    
    .table-responsive {
      overflow-x: auto;
      border-radius: 5px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    
    .table {
      width: 100%;
      border-collapse: collapse;
      background: white;
      margin: 0;
    }
    
    .table th {
      background: linear-gradient(135deg, #34495e, #2c3e50);
      color: white;
      padding: 1rem;
      text-align: left;
      font-weight: 600;
      border: none;
    }
    
    .table td {
      padding: 0.8rem;
      border-bottom: 1px solid #eee;
      border-left: none;
      border-right: none;
    }
    
    .table tr:hover {
      background-color: #f8f9fa;
    }
    
    .badge {
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
      font-size: 0.75rem;
      font-weight: 600;
      text-align: center;
      color: white;
    }
    
    .badge-importacion {
      background-color: #3498db;
    }
    
    .badge-exportacion {
      background-color: #e74c3c;
    }
    
    .no-data {
      text-align: center;
      color: #6c757d;
      font-style: italic;
      padding: 2rem;
    }
    
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 2rem;
      color: #6c757d;
    }
    
    .spinner-border {
      width: 2rem;
      height: 2rem;
      border: 0.25em solid currentColor;
      border-right-color: transparent;
      border-radius: 50%;
      animation: spinner-border 0.75s linear infinite;
      margin-bottom: 1rem;
    }
    
    .spinner-border-sm {
      width: 1rem;
      height: 1rem;
      border-width: 0.125em;
    }
    
    @keyframes spinner-border {
      to { transform: rotate(360deg); }
    }
    
    .alert {
      padding: 1rem;
      border-radius: 5px;
      margin-bottom: 1rem;
    }
    
    .alert-danger {
      background: #f8d7da;
      color: #721c24;
      border: 1px solid #f5c6cb;
    }
    
    .resumen-container {
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 1px solid #eee;
    }
    
    .resumen-card {
      background: linear-gradient(135deg, #ffffff, #f8f9fa);
      padding: 1.5rem;
      border-radius: 10px;
      box-shadow: 0 2px 5px rgba(0,0,0,0.1);
    }
    
    .resumen-card h4 {
      margin: 0 0 1rem 0;
      color: #2c3e50;
    }
    
    .resumen-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
    
    .stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      background: white;
      border-radius: 5px;
      border-left: 4px solid #3498db;
    }
    
    .stat-label {
      font-weight: 600;
      color: #555;
    }
    
    .stat-value {
      font-weight: 700;
      color: #2c3e50;
    }
    
    .me-2 { margin-right: 0.5rem; }
    .mt-3 { margin-top: 1rem; }
    
    @media (max-width: 768px) {
      .filtros-form {
        grid-template-columns: 1fr;
      }
      
      .filtro-actions {
        justify-content: center;
      }
      
      .card-body {
        padding: 1rem;
      }
      
      .table th, .table td {
        padding: 0.5rem;
        font-size: 0.875rem;
      }
    }
  `]
})
export class ListaOperacionesComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly operacionService = inject(OperacionService);
  
  operaciones = signal<OperacionComercioExterior[]>([]);
  cargando = signal(false);
  error = signal<string | null>(null);
  filtrosAplicados = signal(false);

  filtroForm: FormGroup = this.fb.group({
    tipoOperacion: [''],
    fechaInicio: [''],
    fechaFin: ['']
  });

  ngOnInit(): void {
    this.cargarOperaciones();
  }

  cargarOperaciones(): void {
    this.cargando.set(true);
    this.error.set(null);

    this.operacionService.obtenerOperaciones().subscribe({
      next: (data) => {
        this.operaciones.set(data);
        this.cargando.set(false);

        console.log(data);
        
      },
      error: (error) => {
        this.error.set('Error al cargar las operaciones');
        this.cargando.set(false);
        console.error('Error:', error);
      }
    });
  }

  aplicarFiltros(): void {
    this.cargando.set(true);
    this.error.set(null);

    const filtros: FiltroOperaciones = this.filtroForm.value;
    const tienenFiltros = Object.values(filtros).some(valor => valor !== '' && valor !== null);
    this.filtrosAplicados.set(tienenFiltros);

    if (tienenFiltros) {
      this.operacionService.obtenerOperacionesFiltradas(filtros).subscribe({
        next: (data) => {
          this.operaciones.set(data);
          this.cargando.set(false);
        },
        error: (error) => {
          this.error.set('Error al filtrar las operaciones');
          this.cargando.set(false);
          console.error('Error:', error);
        }
      });
    } else {
      this.cargarOperaciones();
    }
  }

  limpiarFiltros(): void {
    this.filtroForm.reset();
    this.filtrosAplicados.set(false);
    this.cargarOperaciones();
  }

  getBadgeClass(tipoOperacion: string): string {
    return tipoOperacion.toLowerCase() === 'importación' ? 'badge-importacion' : 'badge-exportacion';
  }

  formatearFecha(fecha: string, corto: boolean = false): string {
    const date = new Date(fecha);
    if (corto) {
      return date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit'
      });
    }
    return date.toLocaleDateString('es-ES');
  }

  calcularValorTotal(): number {
    return this.operaciones().reduce((total, op) => total + op.valorUSD, 0);
  }

  contarPorTipo(tipo: string): number {
    return this.operaciones().filter(op => op.tipoOperacion === tipo).length;
  }
}