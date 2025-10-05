import { Component, inject, signal, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { OperacionService } from '../services/operacion.service';
import { PaisesService, Pais } from '../services/paises.service';
import { OperacionComercioExterior } from '../models/operacion.model';

@Component({
  selector: 'app-registro-operacion',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './registro-operacion.component.html',
  styles: [`
    /* Estilos específicos del componente */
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
    
    .input:focus {
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }
    
    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none !important;
    }
    
    select.input {
      background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e");
      background-position: right 0.5rem center;
      background-repeat: no-repeat;
      background-size: 1.5em 1.5em;
      padding-right: 2.5rem;
    }
  `]
})
export class RegistroOperacionComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly operacionService = inject(OperacionService);
  private readonly paisesService = inject(PaisesService);
  
  loading = signal(false);
  message = signal<{text: string, type: 'success' | 'error'} | null>(null);
  paises = signal<Pais[]>([]);
  cargandoPaises = signal(false);

  operacionForm: FormGroup = this.fb.group({
    tipoOperacion: ['', Validators.required],
    paisOrigen: ['', Validators.required],
    paisDestino: ['', Validators.required],
    producto: ['', Validators.required],
    valorUSD: ['', [Validators.required, Validators.min(0.01)]],
    fechaOperacion: ['', [Validators.required, this.validarFechaNoFutura]]
  });

  constructor() {
    // Establecer fecha por defecto (hoy)
    const today = new Date().toISOString().split('T')[0];
    this.operacionForm.patchValue({ fechaOperacion: today });
  }

  ngOnInit(): void {
    this.cargarPaises();
  }

  private cargarPaises(): void {
    this.cargandoPaises.set(true);
    this.paisesService.obtenerTodosLosPaises().subscribe({
      next: (paises) => {
        this.paises.set(paises);
        this.cargandoPaises.set(false);
      },
      error: (error) => {
        console.error('Error al cargar países:', error);
        this.cargandoPaises.set(false);
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.operacionForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  validarFechaNoFutura(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const fechaSeleccionada = new Date(control.value);
    const hoy = new Date();
    hoy.setHours(23, 59, 59, 999); // Final del día actual
    
    return fechaSeleccionada > hoy ? { fechaFutura: true } : null;
  }

  getFechaErrorMessage(): string {
    const fechaControl = this.operacionForm.get('fechaOperacion');
    if (fechaControl?.errors?.['required']) {
      return 'La fecha de operación es requerida';
    }
    if (fechaControl?.errors?.['fechaFutura']) {
      return 'La fecha de operación no puede ser futura';
    }
    return '';
  }

  onSubmit(): void {
    if (this.operacionForm.valid) {
      this.loading.set(true);
      this.message.set(null);

      const operacion: OperacionComercioExterior = {
        ...this.operacionForm.value,
        valorUSD: parseFloat(this.operacionForm.value.valorUSD)
      };

      this.operacionService.crearOperacion(operacion).subscribe({
        next: (response) => {
          this.loading.set(false);
          this.message.set({ 
            text: '¡Operación registrada exitosamente! Los datos han sido guardados correctamente.', 
            type: 'success' 
          });
          this.resetForm();        
      
          setTimeout(() => this.message.set(null), 3000);
        },
        error: (error) => {
          this.loading.set(false);
          this.message.set({ 
            text: error.error?.error || 'Ha ocurrido un error al registrar la operación. Por favor, intente nuevamente.', 
            type: 'error' 
          });

          setTimeout(() => this.message.set(null), 3000);
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.operacionForm.controls).forEach(key => {
        this.operacionForm.get(key)?.markAsTouched();
      });
      
      // Mostrar mensaje de validación
      this.message.set({
        text: 'Por favor, complete todos los campos requeridos y corrija los errores antes de continuar.',
        type: 'error'
      });
      
      // Limpiar mensaje después de 6 segundos
      setTimeout(() => this.message.set(null), 3000);
    }
  }

  resetForm(): void {
    this.operacionForm.reset();
    const today = new Date().toISOString().split('T')[0];
    this.operacionForm.patchValue({ fechaOperacion: today });
  }
}