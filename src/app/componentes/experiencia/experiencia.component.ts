import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Experiencia } from 'src/app/model/experiencia.interface';
import { ExperienciaService } from 'src/app/servicios/experiencia.service';
import { TokenService } from 'src/app/servicios/token.service';

@Component({
  selector: 'app-experiencia',
  templateUrl: './experiencia.component.html',
  styleUrls: ['./experiencia.component.css']
})
export class ExperienciaComponent implements OnInit, OnDestroy {
  isCollapsed: boolean = false;
  isAdmin: boolean = false;
  modalAbierto: boolean = false;
  esEdicion: boolean = false;
  itemAEliminar?: Experiencia;
  private subs = new Subscription();

  experiencias: Experiencia[] = [
    {
      id: 1,
      cargo: 'HELP DESK N1',
      nombreEmpresa: 'Pixel It Solutions',
      fecha_inicio: '2022',
      fecha_fin: '',
      descripcion: 'ABM. Atención telefónica. Resolución de incidencias (VPN).'
    },
    {
      id: 2,
      cargo: 'RECSA Callcenter',
      nombreEmpresa: '',
      fecha_inicio: '2021',
      fecha_fin: '',
      descripcion: 'Gestión y atención al cliente, manejo de sistemas internos y resolución de consultas.'
    },
    {
      id: 3,
      cargo: 'STARBUCKS Coffee',
      nombreEmpresa: '',
      fecha_inicio: '2019',
      fecha_fin: '2020',
      descripcion: 'Atención al cliente, trabajo en equipo y gestión operativa bajo estándares de calidad.'
    }
  ];

  formItem: Experiencia = this.crearItemVacio();

  constructor(
    private experienciaService: ExperienciaService,
    private tokenService: TokenService
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.tokenService.isAdmin();
    this.cargarExperiencias();

    this.subs.add(
      this.tokenService.isAdmin$.subscribe(admin => {
        const cambioAAdmin = !this.isAdmin && admin;
        this.isAdmin = admin;
        if (!admin) {
          this.modalAbierto = false;
          this.itemAEliminar = undefined;
        } else if (cambioAAdmin) {
          this.cargarExperiencias();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private crearItemVacio(): Experiencia {
    return {
      id: 0,
      cargo: '',
      nombreEmpresa: '',
      fecha_inicio: '',
      fecha_fin: '',
      descripcion: ''
    };
  }

  cargarExperiencias(): void {
    this.experienciaService.getExperiencias().subscribe({
      next: (data) => {
        if (Array.isArray(data) && data.length > 0) {
          this.experiencias = data;
        }
      },
      error: (err) => {
        console.warn('Usando datos iniciales de experiencia:', err.message);
      }
    });
  }

  toggleCollapse(): void {
    this.isCollapsed = !this.isCollapsed;
  }

  abrirModalAgregar(event?: Event): void {
    event?.stopPropagation();
    if (!this.isAdmin) {
      return;
    }
    this.isCollapsed = false;
    this.esEdicion = false;
    this.formItem = this.crearItemVacio();
    this.modalAbierto = true;
  }

  abrirModalEditar(item: Experiencia, event?: Event): void {
    event?.stopPropagation();
    if (!this.isAdmin) {
      return;
    }
    this.esEdicion = true;
    this.formItem = {
      ...item,
      nombreEmpresa: item.nombreEmpresa ?? item.nombre_empresa ?? ''
    };
    this.modalAbierto = true;
  }

  cerrarModal(): void {
    this.modalAbierto = false;
  }

  guardar(): void {
    if (!this.isAdmin || !this.formItem.cargo.trim()) {
      return;
    }
    const empresa = this.formItem.nombreEmpresa ?? this.formItem.nombre_empresa ?? '';
    this.formItem.nombreEmpresa = empresa;

    if (this.esEdicion) {
      const actualizado = { ...this.formItem };
      this.experiencias = this.experiencias.map(e => (e.id === actualizado.id ? actualizado : e));
      this.modalAbierto = false;

      this.experienciaService.updateExperiencia(actualizado).subscribe({
        next: (res) => {
          if (res && res.id) {
            this.experiencias = this.experiencias.map(e => (e.id === actualizado.id ? res : e));
          } else {
            this.cargarExperiencias();
          }
        },
        error: (err) => console.warn('Experiencia actualizada localmente:', err.message)
      });
    } else {
      const tempId = Date.now();
      const nuevo: Experiencia = { ...this.formItem, id: tempId };
      this.experiencias = [nuevo, ...this.experiencias];
      this.modalAbierto = false;

      const payload = { ...this.formItem };
      delete (payload as Partial<Experiencia>).id;
      this.experienciaService.addExperiencia(payload as Experiencia).subscribe({
        next: (res) => {
          if (res && res.id) {
            this.experiencias = this.experiencias.map(e => (e.id === tempId ? res : e));
          } else {
            this.cargarExperiencias();
          }
        },
        error: (err) => console.warn('Experiencia agregada localmente:', err.message)
      });
    }
  }

  confirmarEliminar(item: Experiencia, event?: Event): void {
    event?.stopPropagation();
    if (!this.isAdmin) {
      return;
    }
    this.itemAEliminar = item;
  }

  cancelarEliminar(): void {
    this.itemAEliminar = undefined;
  }

  eliminar(): void {
    if (!this.isAdmin || !this.itemAEliminar) {
      return;
    }
    const id = this.itemAEliminar.id;
    this.experiencias = this.experiencias.filter(e => e.id !== id);
    this.itemAEliminar = undefined;

    this.experienciaService.deleteExperiencia(id).subscribe({
      error: (err) => console.warn('Experiencia eliminada localmente:', err.message)
    });
  }
}
