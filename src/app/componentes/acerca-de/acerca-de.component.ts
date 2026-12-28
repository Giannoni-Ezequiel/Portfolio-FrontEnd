import { Component, OnDestroy, OnInit } from '@angular/core';
import { Persona } from 'src/app/model/persona.interface';
import { PersonaService } from 'src/app/servicios/persona.service';
import { FormControl, NgForm } from '@angular/forms';
import { TokenService } from 'src/app/servicios/token.service';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-acerca-de',
  templateUrl: './acerca-de.component.html',
  styleUrls: ['./acerca-de.component.css']
})
export class AcercaDeComponent implements OnInit, OnDestroy {
  public personas: Persona[] = [];
  public persona?: Persona;
  public editPersona: Persona | undefined;
  public deletePersona!: Persona;
  roles: string[] = [];
  isAdmin: boolean = false;
  private adminSub?: Subscription;

  name = new FormControl('');

  get nombreCompleto(): string {
    if (this.persona && this.persona.nombre) {
      return `${this.persona.nombre} ${this.persona.apellido || ''}`.trim();
    }
    return 'Ezequiel Giannoni';
  }

  modalAbierto: boolean = false;

  constructor(
    private personaService: PersonaService,
    private tokenService: TokenService
  ) {}

  ngOnInit(): void {
    this.getPersonas();
    this.roles = this.tokenService.getAuthorities();
    this.isAdmin = this.tokenService.isAdmin();

    this.adminSub = this.tokenService.isAdmin$.subscribe(isAdmin => {
      this.roles = this.tokenService.getAuthorities();
      this.isAdmin = isAdmin;
      if (!isAdmin) {
        this.modalAbierto = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.adminSub?.unsubscribe();
  }

  abrirModalEdicion(): void {
    if (!this.isAdmin) {
      return;
    }
    if (!this.persona) {
      this.persona = {
        id: 1,
        nombre: 'Ezequiel',
        apellido: 'Giannoni',
        titulo: 'Full Stack Developer Jr',
        domicilio: 'Buenos Aires, Argentina',
        telefono: '',
        correo: 'egiannoni@frba.utn.edu.ar',
        sobre_mi: 'Candidato en ingeniería en sistemas de información experto en crear aplicaciones de alto rendimiento con una arquitectura bien organizada. Atento a las innovaciones y su impacto a nivel global. Resolución de problemas y control de calidad. Desarrollo de sistemas y herramientas con énfasis en el rendimiento y la escalabilidad. Mantenimiento de bases de datos, documentos funcionales y técnicos. Participación en todos los aspectos de un proyecto, desde el diseño y el desarrollo hasta las pruebas.',
        img: 'assets/Ezequiel Giannoni 3.jpg'
      };
    }
    this.editPersona = { ...this.persona };
    this.modalAbierto = true;
  }

  cerrarModal(): void {
    this.modalAbierto = false;
  }

  guardarEdicion(): void {
    if (!this.isAdmin || !this.editPersona) {
      return;
    }
    this.persona = { ...this.editPersona };
    this.modalAbierto = false;
    this.personaService.updatePersona(this.persona).subscribe({
      next: (response) => {
        this.persona = response || this.persona;
      },
      error: (err) => {
        console.warn('Error al actualizar perfil en backend:', err.message);
      }
    });
  }

  public getPersonas(): void {
    this.personaService.getPersonas().subscribe({
      next: (response: Persona[]) => {
        this.personas = response;
        if (response && response.length > 0) {
          this.persona = response[0];
        }
      },
      error: (error: HttpErrorResponse) => {
        console.warn('No se pudo conectar con el servidor de personas:', error.message);
      }
    });
  }

  public onAddPersona(addForm: NgForm): void {
    if (!this.isAdmin) {
      return;
    }
    this.personaService.addPersona(addForm.value).subscribe(
      () => {
        this.getPersonas();
        addForm.reset();
      },
      (error: HttpErrorResponse) => {
        console.warn(error.message);
        addForm.reset();
      }
    );
  }

  public onEditPersona(persona: Persona): void {
    if (!this.isAdmin) {
      return;
    }
    this.personaService.updatePersona(persona).subscribe(
      () => {
        this.getPersonas();
      },
      (error: HttpErrorResponse) => {
        console.warn(error.message);
      }
    );
  }
}
