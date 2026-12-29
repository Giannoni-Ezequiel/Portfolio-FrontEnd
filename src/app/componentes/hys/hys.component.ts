import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { HyS } from 'src/app/model/hys.interface';
import { HysService } from 'src/app/servicios/hys.service';
import { TokenService } from 'src/app/servicios/token.service';

@Component({
  selector: 'app-hys',
  templateUrl: './hys.component.html',
  styleUrls: ['./hys.component.css']
})
export class HysComponent implements OnInit, OnDestroy {
  isCollapsed: boolean = false;
  isAdmin: boolean = false;
  modalAbierto: boolean = false;
  esEdicion: boolean = false;
  itemAEliminar?: HyS;
  private subs = new Subscription();

  iconosSugeridos: string[] = [
    'assets/Java.png',
    'assets/SpringBoot.jpg',
    'assets/Angular.png',
    'assets/Bootstrap.png',
    'assets/MySQL.png',
    'assets/html.png',
    'assets/CSS.png',
    'assets/js.png',
    'assets/git.png',
    'assets/Flutter.png',
    'assets/AndroidStudio.jpg',
    'assets/AdobeXD.png',
    'assets/Seguridad en si mismo.png',
    'assets/Comprension escrita.jpg',
    'assets/Comunicacion efectiva.jpg',
    'assets/Comunicacion escrita.png'
  ];

  skills: HyS[] = [
    { id: 1, nombre: 'Java', porcentaje: 70, img: 'assets/Java.png' },
    { id: 2, nombre: 'Bootstrap', porcentaje: 75, img: 'assets/Bootstrap.png' },
    { id: 3, nombre: 'MySQL', porcentaje: 70, img: 'assets/MySQL.png' },
    { id: 4, nombre: 'Autoconfianza', porcentaje: 85, img: 'assets/Seguridad en si mismo.png' },
    { id: 5, nombre: 'Comprensión', porcentaje: 90, img: 'assets/Comprension escrita.jpg' }
  ];

  formItem: HyS = this.crearItemVacio();

  constructor(
    private hysService: HysService,
    private tokenService: TokenService
  ) {}

  ngOnInit(): void {
    this.isAdmin = this.tokenService.isAdmin();
    this.cargarSkills();

    this.subs.add(
      this.tokenService.isAdmin$.subscribe(admin => {
        const cambioAAdmin = !this.isAdmin && admin;
        this.isAdmin = admin;
        if (!admin) {
          this.modalAbierto = false;
          this.itemAEliminar = undefined;
        } else if (cambioAAdmin) {
          this.cargarSkills();
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.unsubscribe();
  }

  private crearItemVacio(): HyS {
    return {
      id: 0,
      nombre: '',
      porcentaje: 75,
      img: ''
    };
  }

  cargarSkills(): void {
    this.hysService.getSkills().subscribe({
      next: (data) => {
        if (Array.isArray(data) && data.length > 0) {
          this.skills = data;
        }
      },
      error: (err) => {
        console.warn('Usando datos iniciales de skills:', err.message);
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

  abrirModalEditar(item: HyS, event?: Event): void {
    event?.stopPropagation();
    if (!this.isAdmin) {
      return;
    }
    this.esEdicion = true;
    this.formItem = {
      ...item,
      nombre: item.nombre ?? item.hys ?? ''
    };
    this.modalAbierto = true;
  }

  cerrarModal(): void {
    this.modalAbierto = false;
  }

  guardar(): void {
    const skillName = (this.formItem.nombre ?? this.formItem.hys ?? '').trim();
    if (!this.isAdmin || !skillName) {
      return;
    }
    const pct = Math.min(100, Math.max(0, Number(this.formItem.porcentaje) || 0));
    this.formItem.nombre = skillName;
    this.formItem.porcentaje = pct;

    if (this.esEdicion) {
      const actualizado = { ...this.formItem };
      this.skills = this.skills.map(s => (s.id === actualizado.id ? actualizado : s));
      this.modalAbierto = false;

      this.hysService.updateSkill(actualizado).subscribe({
        next: (res) => {
          if (res && res.id) {
            this.skills = this.skills.map(s => (s.id === actualizado.id ? res : s));
          } else {
            this.cargarSkills();
          }
        },
        error: (err) => console.warn('Skill actualizada localmente:', err.message)
      });
    } else {
      const tempId = Date.now();
      const nuevo: HyS = { ...this.formItem, id: tempId };
      this.skills = [...this.skills, nuevo];
      this.modalAbierto = false;

      const payload = { ...this.formItem };
      delete (payload as Partial<HyS>).id;
      this.hysService.addSkill(payload as HyS).subscribe({
        next: (res) => {
          if (res && res.id) {
            this.skills = this.skills.map(s => (s.id === tempId ? res : s));
          } else {
            this.cargarSkills();
          }
        },
        error: (err) => console.warn('Skill agregada localmente:', err.message)
      });
    }
  }

  confirmarEliminar(item: HyS, event?: Event): void {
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
    this.skills = this.skills.filter(s => s.id !== id);
    this.itemAEliminar = undefined;

    this.hysService.deleteSkill(id).subscribe({
      error: (err) => console.warn('Skill eliminada localmente:', err.message)
    });
  }
}
