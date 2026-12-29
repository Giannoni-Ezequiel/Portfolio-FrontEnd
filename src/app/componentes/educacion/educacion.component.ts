import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Educacion } from 'src/app/model/educacion.interface';
import { EducacionService } from 'src/app/servicios/educacion.service';
import { TokenService } from 'src/app/servicios/token.service';

@Component({
  selector: 'app-educacion',
  templateUrl: './educacion.component.html',
  styleUrls: ['./educacion.component.css']
})
export class EducacionComponent implements OnInit, OnDestroy {
  isCollapsed: boolean = false;
  isAdmin: boolean = false;
  modalAbierto: boolean = false;
  esEdicion: boolean = false;
  itemAEliminar?: Educacion;
  private subs = new Subscription();

  educaciones: Educacion[] = [
    {
      id: 1,
      titulo: 'Ingeniería en Sistemas de Información',
      nombre: 'Universidad Tecnológica Nacional (UTN)',
      fecha_inicio: '2021',
      fecha_fin: '2025',
      img: '',
      descripcion: ''
    },
    {
      id: 2,
      titulo: 'Desarrollador Web Full Stack Jr Java',
      nombre: 'Argentina Programa',
      fecha_inicio: '2021',
      fecha_fin: '2022',
      img: '',
      descripcion: ''
    },
    {
      id: 3,
      titulo: 'Habilidades Blandas',
      nombre: 'Accenture',
      fecha_inicio: '2021',
      fecha_fin: '',
      img: '',
      descripcion: ''
    }
  ];

  formItem: Educacion = this.crearItemVacio();

  constructor(
    private educacionService: EducacionService,
    private tokenService: TokenService
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.tokenService.isAdmin();
    this.cargarEducaciones();

    this.subs.add(
      this.tokenService.isAdmin$.subscribe(admin => {
        const cambioAAdmin = !this.isAdmin && admin;
        this.isAdmin = admin;
        if (!admin) {
          this.modalAbierto = false;
          this.itemAEliminar = undefined;
        } else if (cambioAAdmin) {
          this.cargarEducaciones();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private crearItemVacio(): Educacion {
    return {
      id: 0,
      titulo: '',
      nombre: '',
      fecha_inicio: '',
      fecha_fin: '',
      img: '',
      descripcion: ''
    };
  }

  cargarEducaciones(): void {
    this.educacionService.getEducaciones().subscribe({
      next: (data) => {
        if (Array.isArray(data) && data.length > 0) {
          this.educaciones = data;
        }
      },
      error: (err) => {
        console.warn('Usando datos iniciales de educación:', err.message);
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

  abrirModalEditar(item: Educacion, event?: Event): void {
    event?.stopPropagation();
    if (!this.isAdmin) {
      return;
    }
    this.esEdicion = true;
    this.formItem = {
      ...item,
      nombre: item.nombre ?? item.lugar ?? ''
    };
    this.modalAbierto = true;
  }

  cerrarModal(): void {
    this.modalAbierto = false;
  }

  guardar(): void {
    if (!this.isAdmin || !this.formItem.titulo.trim()) {
      return;
    }
    const institucion = this.formItem.nombre ?? this.formItem.lugar ?? '';
    this.formItem.nombre = institucion;

    if (this.esEdicion) {
      const actualizado = { ...this.formItem };
      this.educaciones = this.educaciones.map(e => (e.id === actualizado.id ? actualizado : e));
      this.modalAbierto = false;

      this.educacionService.updateEducacion(actualizado).subscribe({
        next: (res) => {
          if (res && res.id) {
            this.educaciones = this.educaciones.map(e => (e.id === actualizado.id ? res : e));
          } else {
            this.cargarEducaciones();
          }
        },
        error: (err) => console.warn('Educación actualizada localmente:', err.message)
      });
    } else {
      const tempId = Date.now();
      const nuevo: Educacion = { ...this.formItem, id: tempId };
      this.educaciones = [nuevo, ...this.educaciones];
      this.modalAbierto = false;

      const payload = { ...this.formItem };
      delete (payload as Partial<Educacion>).id;
      this.educacionService.addEducacion(payload as Educacion).subscribe({
        next: (res) => {
          if (res && res.id) {
            this.educaciones = this.educaciones.map(e => (e.id === tempId ? res : e));
          } else {
            this.cargarEducaciones();
          }
        },
        error: (err) => console.warn('Educación agregada localmente:', err.message)
      });
    }
  }

  confirmarEliminar(item: Educacion, event?: Event): void {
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
    this.educaciones = this.educaciones.filter(e => e.id !== id);
    this.itemAEliminar = undefined;

    this.educacionService.deleteEducacion(id).subscribe({
      error: (err) => console.warn('Educación eliminada localmente:', err.message)
    });
  }
}
