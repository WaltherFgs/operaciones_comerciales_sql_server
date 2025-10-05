
import { Component, OnInit, ViewChild, ElementRef, signal, inject, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OperacionService } from '../services/operacion.service';
import { PaisesService, Pais } from '../services/paises.service';
import { EstadisticasDto } from '../models/operacion.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-estadisticas',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './estadisticas.component.html',
  styles: [`
    .animate-slide-up {
      animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1);
    }
    
    @keyframes slideUp {
      from {
        opacity: 0;
        transform: translateY(30px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    
    .card {
      border-radius: 12px;
    }
    
    .input:focus {
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
    
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none !important;
    }

    .chart-container {
      position: relative;
      background: #ffffff;
      border-radius: 20px;
      padding: 40px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      border: 1px solid #f1f5f9;
      transition: all 0.3s ease;
    }

    .chart-container:hover {
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
    }

    .chart-title {
      color: #0f172a;
      font-weight: 600;
      font-size: 1.5rem;
      margin-bottom: 32px;
      text-align: center;
      letter-spacing: -0.025em;
    }

    .stats-summary {
      display: flex;
      justify-content: space-around;
      margin-bottom: 40px;
      gap: 24px;
    }

    .stat-card {
      background: #fafbfc;
      border-radius: 16px;
      padding: 24px;
      text-align: center;
      border: 1px solid #f0f4f8;
      flex: 1;
      transition: all 0.2s ease;
    }

    .stat-card:hover {
      background: #f7fafc;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.06);
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 700;
      margin-bottom: 8px;
      letter-spacing: -0.025em;
    }

    .stat-label {
      font-size: 0.9rem;
      color: #475569;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
  `]
})
export class EstadisticasComponent implements OnInit, OnDestroy {
  @ViewChild('graficoTipos', { static: false }) graficoTiposRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('graficoPaises', { static: false }) graficoPaisesRef!: ElementRef<HTMLCanvasElement>;

  private readonly fb = inject(FormBuilder);
  private readonly operacionService = inject(OperacionService);
  private readonly paisesService = inject(PaisesService);
  
  estadisticas = signal<EstadisticasDto | null>(null);
  cargando = signal(false);
  error = signal<string | null>(null);
  paises = signal<Pais[]>([]);
  cargandoPaises = signal(false);

  private graficoTipos: Chart | null = null;
  private graficoPaises: Chart | null = null;

  fechaForm: FormGroup = this.fb.group({
    fechaInicio: ['', Validators.required],
    fechaFin: ['', Validators.required],
    pais: [''] // Campo opcional para filtrar por país
  });

  ngOnInit(): void {
    this.establecerFechasPorDefecto();
    this.cargarPaises();
  }

  establecerFechasPorDefecto(): void {
    // Establecer un rango amplio que incluya todos los datos de prueba
    const fechaInicio = new Date('2023-01-01');
    const fechaFin = new Date('2025-12-31');

    const formatoFecha = (fecha: Date) => fecha.toISOString().split('T')[0];

    this.fechaForm.patchValue({
      fechaInicio: formatoFecha(fechaInicio),
      fechaFin: formatoFecha(fechaFin)
    });
  }

  cargarPaises(): void {
    this.cargandoPaises.set(true);
    this.paisesService.obtenerTodosLosPaises().subscribe({
      next: (paises) => {
        this.paises.set(paises);
        this.cargandoPaises.set(false);
      },
      error: (error) => {
        this.cargandoPaises.set(false);
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.fechaForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  limpiarFiltros(): void {
    this.fechaForm.reset();
    this.establecerFechasPorDefecto();
    this.estadisticas.set(null);
    
    // Destruir ambas gráficas
    if (this.graficoTipos) {
      this.graficoTipos.destroy();
      this.graficoTipos = null;
    }
    if (this.graficoPaises) {
      this.graficoPaises.destroy();
      this.graficoPaises = null;
    }
  }

  generarEstadisticas(): void {
    if (this.fechaForm.valid) {
      this.cargando.set(true);
      this.error.set(null);

      const { fechaInicio, fechaFin, pais } = this.fechaForm.value;
      
      // Limpiar el valor del país para evitar strings vacíos
      const paisFiltro = pais && pais.trim() !== '' ? pais.trim() : undefined;
      
      this.operacionService.obtenerEstadisticas(fechaInicio, fechaFin, paisFiltro).subscribe({
        next: (data) => {
          this.estadisticas.set(data);
          this.cargando.set(false);
          
          // Esperar a que la vista se actualice antes de crear los gráficos
          setTimeout(() => {
            this.crearGraficos();
          }, 100);
        },
        error: (error) => {
          console.error('Error al obtener estadísticas:', error);
          this.error.set(error.error?.error || 'No se pudieron obtener las estadísticas. Por favor, intente nuevamente.');
          this.cargando.set(false);
        }
      });
    } else {
      Object.keys(this.fechaForm.controls).forEach(key => {
        this.fechaForm.get(key)?.markAsTouched();
      });
    }
  }

  private crearGraficos(): void {
    const stats = this.estadisticas();
    if (!stats) return;

    // Destruir gráficas existentes antes de crear nuevas
    if (this.graficoTipos) {
      this.graficoTipos.destroy();
      this.graficoTipos = null;
    }
    if (this.graficoPaises) {
      this.graficoPaises.destroy();
      this.graficoPaises = null;
    }

    this.crearGraficoTipos(stats);
    
    // Solo crear gráfica de países si hay filtro de país Y hay datos
    const filtros = this.fechaForm.value;
    if (filtros.pais && filtros.pais.trim() !== '' && stats.operacionesPorPais.length > 0) {
      this.crearGraficoPaises(stats);
    }
  }

  private crearGraficoTipos(stats: EstadisticasDto): void {
    if (this.graficoTipos) {
      this.graficoTipos.destroy();
    }

    const ctx = this.graficoTiposRef?.nativeElement?.getContext('2d');
    if (!ctx) return;

    // Usar los valores monetarios para la gráfica
    const importacionesValor = Number(stats.valorTotalImportaciones) || 0;
    const exportacionesValor = Number(stats.valorTotalExportaciones) || 0;

    // Si no hay datos, no crear gráfica
    if (importacionesValor === 0 && exportacionesValor === 0) {
      return;
    }

    const datosGrafica = [importacionesValor, exportacionesValor];
    const etiquetas = ['Importaciones', 'Exportaciones'];


    const colores = ['#059669', '#2563eb']; // Verde para importaciones, azul para exportaciones
    const coloresBorde = ['#047857', '#1d4ed8'];

    this.graficoTipos = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: etiquetas,
        datasets: [{
          label: 'Valor en USD',
          data: datosGrafica,
          backgroundColor: colores,
          borderColor: coloresBorde,
          borderWidth: 2,
          hoverBackgroundColor: ['#10b981', '#3b82f6'],
          hoverBorderColor: ['#047857', '#1d4ed8'],
          hoverBorderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'bottom',
            labels: {
              font: {
                size: 14,
                weight: 'bold'
              },
              color: '#334155',
              padding: 20,
              usePointStyle: true,
              pointStyle: 'circle'
            }
          },
          tooltip: {
            backgroundColor: '#0f172a',
            titleColor: '#ffffff',
            bodyColor: '#f1f5f9',
            borderWidth: 0,
            cornerRadius: 12,
            padding: 20,
            titleFont: {
              size: 16,
              weight: 'bold'
            },
            bodyFont: {
              size: 14,
              weight: 'bold'
            },
            displayColors: true,
            callbacks: {
              label: function(context) {
                const total = importacionesValor + exportacionesValor;
                const percentage = total > 0 ? ((context.parsed / total) * 100).toFixed(1) : '0';
                const value = context.parsed;
                return `${context.label}: $${value.toLocaleString('en-US')} (${percentage}%)`;
              }
            }
          }
        },
        animation: {
          duration: 2000,
          easing: 'easeInOutQuart'
        },
        layout: {
          padding: {
            top: 20,
            bottom: 20,
            left: 20,
            right: 20
          }
        }
      },
      plugins: [{
        id: 'centerText',
        beforeDraw: function(chart) {
          const ctx = chart.ctx;
          const centerX = chart.chartArea.left + (chart.chartArea.right - chart.chartArea.left) / 2;
          const centerY = chart.chartArea.top + (chart.chartArea.bottom - chart.chartArea.top) / 2;
          
          const total = importacionesValor + exportacionesValor;
          
          ctx.save();
          ctx.font = 'bold 16px system-ui, sans-serif';
          ctx.fillStyle = '#0f172a';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          
          // Texto del total
          ctx.fillText('Total', centerX, centerY - 10);
          ctx.font = 'bold 20px system-ui, sans-serif';
          ctx.fillText(`$${total.toLocaleString('en-US')}`, centerX, centerY + 10);
          
          ctx.restore();
        }
      }]
    });
  }

  private crearGraficoPaises(stats: EstadisticasDto): void {
    if (this.graficoPaises) {
      this.graficoPaises.destroy();
    }

    const ctx = this.graficoPaisesRef?.nativeElement?.getContext('2d');
    if (!ctx) return;

    // Tomar los top 10 países para mejor visualización
    const topPaises = stats.operacionesPorPais.slice(0, 10);

    this.graficoPaises = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: topPaises.map(p => p.pais),
        datasets: [{
          label: 'Cantidad de Operaciones',
          data: topPaises.map(p => p.cantidad),
          backgroundColor: '#2563eb',
          borderColor: '#2563eb',
          borderWidth: 1,
          yAxisID: 'y'
        }, {
          label: 'Valor Total (USD)',
          data: topPaises.map(p => p.valorTotal),
          backgroundColor: '#059669',
          borderColor: '#059669',
          borderWidth: 1,
          yAxisID: 'y1'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
          mode: 'index',
          intersect: false,
        },
        plugins: {
          legend: {
            position: 'top'
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                if (context.datasetIndex === 0) {
                  return `${context.dataset.label}: ${context.parsed.y} operaciones`;
                } else {
                  return `${context.dataset.label}: $${context.parsed.y.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
                }
              }
            }
          }
        },
        scales: {
          x: {
            ticks: {
              maxRotation: 45,
              minRotation: 45
            }
          },
          y: {
            type: 'linear',
            display: true,
            position: 'left',
            title: {
              display: true,
              text: 'Cantidad de Operaciones'
            },
            beginAtZero: true
          },
          y1: {
            type: 'linear',
            display: true,
            position: 'right',
            title: {
              display: true,
              text: 'Valor Total (USD)'
            },
            beginAtZero: true,
            grid: {
              drawOnChartArea: false,
            },
            ticks: {
              callback: function(value) {
                return '$' + Number(value).toLocaleString('en-US');
              }
            }
          }
        }
      }
    });
  }

  ngOnDestroy(): void {
    if (this.graficoTipos) {
      this.graficoTipos.destroy();
    }
    if (this.graficoPaises) {
      this.graficoPaises.destroy();
    }
  }
}