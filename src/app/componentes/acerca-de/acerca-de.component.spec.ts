import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { AcercaDeComponent } from './acerca-de.component';
import { PersonaService } from 'src/app/servicios/persona.service';
import { TokenService } from 'src/app/servicios/token.service';
import { Persona } from 'src/app/model/persona.interface';

describe('AcercaDeComponent (Template: Vista Publica vs Edicion con ROLE_ADMIN)', () => {
  let component: AcercaDeComponent;
  let fixture: ComponentFixture<AcercaDeComponent>;
  let personaServiceSpy: jasmine.SpyObj<PersonaService>;
  let tokenService: TokenService;

  const mockPersona: Persona = {
    id: 1,
    nombre: 'Ezequiel',
    apellido: 'Giannoni',
    titulo: 'Full Stack Developer Jr',
    domicilio: 'Buenos Aires, Argentina',
    telefono: '',
    correo: 'egiannoni@frba.utn.edu.ar',
    sobre_mi: 'Desarrollo de software escalable.',
    img: 'assets/Ezequiel Giannoni 3.jpg'
  };

  beforeEach(async () => {
    window.sessionStorage.clear();
    personaServiceSpy = jasmine.createSpyObj('PersonaService', [
      'getPersonas',
      'addPersona',
      'updatePersona'
    ]);
    personaServiceSpy.getPersonas.and.returnValue(of([mockPersona]));
    personaServiceSpy.updatePersona.and.callFake((p: Persona) => of(p));

    await TestBed.configureTestingModule({
      declarations: [AcercaDeComponent],
      imports: [FormsModule, ReactiveFormsModule],
      providers: [
        TokenService,
        { provide: PersonaService, useValue: personaServiceSpy }
      ]
    }).compileComponents();

    tokenService = TestBed.inject(TokenService);
    fixture = TestBed.createComponent(AcercaDeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  describe('Vista Publica (sin iniciar sesion)', () => {
    it('debe mostrar la informacion publica del perfil y ocultar los controles de edicion', () => {
      const el: HTMLElement = fixture.nativeElement;

      expect(component.isAdmin).toBeFalse();
      expect(el.querySelector('.nombre')?.textContent).toContain('Ezequiel Giannoni');
      expect(el.querySelector('.admin-toolbar')).toBeNull();
      expect(el.querySelector('.modal')).toBeNull();
    });

    it('debe impedir abrir el modal o guardar cambios sin ROLE_ADMIN', () => {
      component.abrirModalEdicion();
      expect(component.modalAbierto).toBeFalse();

      component.guardarEdicion();
      expect(personaServiceSpy.updatePersona).not.toHaveBeenCalled();
    });
  });

  describe('Usuario autenticado sin rol administrador (ROLE_USER)', () => {
    it('no debe habilitar la barra de edicion si no posee ROLE_ADMIN', () => {
      tokenService.setToken('jwt-user');
      tokenService.setAuthorities(['ROLE_USER']);
      fixture.detectChanges();

      const el: HTMLElement = fixture.nativeElement;
      expect(component.isAdmin).toBeFalse();
      expect(el.querySelector('.admin-toolbar')).toBeNull();
    });
  });

  describe('Vista Administrador (sesion iniciada con ROLE_ADMIN)', () => {
    beforeEach(() => {
      tokenService.setToken('jwt-admin');
      tokenService.setAuthorities(['ROLE_ADMIN']);
      fixture.detectChanges();
    });

    it('debe mostrar el boton Editar Perfil al autenticarse con ROLE_ADMIN', () => {
      const el: HTMLElement = fixture.nativeElement;
      const editBtn = el.querySelector('.admin-toolbar button');

      expect(component.isAdmin).toBeTrue();
      expect(editBtn).not.toBeNull();
      expect(editBtn?.textContent).toContain('Editar Perfil');
    });

    it('debe abrir el modal de edicion, actualizar datos y cerrar al guardar', () => {
      component.abrirModalEdicion();
      fixture.detectChanges();

      expect(component.modalAbierto).toBeTrue();
      expect(fixture.nativeElement.querySelector('.modal')).not.toBeNull();

      component.editPersona!.titulo = 'Full Stack Engineer';
      component.guardarEdicion();
      fixture.detectChanges();

      expect(personaServiceSpy.updatePersona).toHaveBeenCalled();
      expect(component.persona?.titulo).toBe('Full Stack Engineer');
      expect(component.modalAbierto).toBeFalse();
    });

    it('debe cerrar automaticamente el modal y ocultar controles al cerrar sesion', () => {
      component.abrirModalEdicion();
      fixture.detectChanges();
      expect(component.modalAbierto).toBeTrue();

      tokenService.logOut();
      fixture.detectChanges();

      expect(component.isAdmin).toBeFalse();
      expect(component.modalAbierto).toBeFalse();
      expect(fixture.nativeElement.querySelector('.admin-toolbar')).toBeNull();
    });
  });
});
