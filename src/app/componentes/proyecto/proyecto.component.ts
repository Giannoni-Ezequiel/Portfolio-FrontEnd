import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { Proyecto } from 'src/app/model/proyectos.interface';
import { ProyectoService } from 'src/app/servicios/proyecto.service';
import { TokenService } from 'src/app/servicios/token.service';

@Component({
  selector: 'app-proyecto',
  templateUrl: './proyecto.component.html',
  styleUrls: ['./proyecto.component.css']
})
export class ProyectoComponent implements OnInit, OnDestroy {
  isCollapsed: boolean = false;
  isAdmin: boolean = false;
  modalAbierto: boolean = false;
  esEdicion: boolean = false;
  itemAEliminar?: Proyecto;
  private subs = new Subscription();

  proyectos: Proyecto[] = [
    {
      id: 1,
      nombre: 'App Mobile',
      descripcion: 'Aplicación desarrollada con Flutter con el fin de brindar y monitorear soporte técnico a Relojes SmartWatch.',
      fecha: '2022',
      img: '',
      github: '',
      proyecto: ''
    }
  ];

  formItem: Proyecto = this.crearItemVacio();

  constructor(
    private proyectoService: ProyectoService,
    private tokenService: TokenService
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.tokenService.isAdmin();
    this.cargarProyectos();

    this.subs.add(
      this.tokenService.isAdmin$.subscribe(admin => {
        const cambioAAdmin = !this.isAdmin && admin;
        this.isAdmin = admin;
        if (!admin) {
          this.modalAbierto = false;
          this.itemAEliminar = undefined;
        } else if (cambioAAdmin) {
          this.cargarProyectos();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private crearItemVacio(): Proyecto {
    return {
      id: 0,
      nombre: '',
      descripcion: '',
      fecha: '',
      img: '',
      github: '',
      proyecto: ''
    };
  }

  cargarProyectos(): void {
    this.proyectoService.getProyectos().subscribe({
      next: (data) => {
        if (Array.isArray(data) && data.length > 0) {
          this.proyectos = data;
        }
      },
      error: (err) => {
        console.warn('Usando datos iniciales de proyectos:', err.message);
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

  abrirModalEditar(item: Proyecto, event?: Event): void {
    event?.stopPropagation();
    if (!this.isAdmin) {
      return;
    }
    this.esEdicion = true;
    this.formItem = { ...item };
    this.modalAbierto = true;
  }

  cerrarModal(): void {
    this.modalAbierto = false;
  }

  guardar(): void {
    if (!this.isAdmin || !this.formItem.nombre.trim()) {
      return;
    }

    if (this.esEdicion) {
      const actualizado = { ...this.formItem };
      this.proyectos = this.proyectos.map(p => (p.id === actualizado.id ? actualizado : p));
      this.modalAbierto = false;

      this.proyectoService.updateProyecto(actualizado).subscribe({
        next: (res) => {
          if (res && res.id) {
            this.proyectos = this.proyectos.map(p => (p.id === actualizado.id ? res : p));
          }
        },
        error: (err) => console.warn('Proyecto actualizado localmente:', err.message)
      });
    } else {
      const tempId = Date.now();
      const nuevo: Proyecto = { ...this.formItem, id: tempId };
      this.proyectos = [nuevo, ...this.proyectos];
      this.modalAbierto = false;

      const payload = { ...this.formItem };
      delete (payload as Partial<Proyecto>).id;
      this.proyectoService.addProyecto(payload as Proyecto).subscribe({
        next: (res) => {
          if (res && res.id) {
            this.proyectos = this.proyectos.map(p => (p.id === tempId ? res : p));
          }
        },
        error: (err) => console.warn('Proyecto agregado localmente:', err.message)
      });
    }
  }

  confirmarEliminar(item: Proyecto, event?: Event): void {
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
    this.proyectos = this.proyectos.filter(p => p.id !== id);
    this.itemAEliminar = undefined;

    this.proyectoService.deleteProyecto(id).subscribe({
      error: (err) => console.warn('Proyecto eliminado localmente:', err.message)
    });
  }
}
