import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { ProyectoComponent } from './proyecto.component';
import { ProyectoService } from 'src/app/servicios/proyecto.service';
import { TokenService } from 'src/app/servicios/token.service';

describe('ProyectoComponent (Template: Seccion Plegable y ABM con ROLE_ADMIN)', () => {
  let component: ProyectoComponent;
  let fixture: ComponentFixture<ProyectoComponent>;
  let proyServiceSpy: jasmine.SpyObj<ProyectoService>;
  let tokenService: TokenService;

  beforeEach(async () => {
    window.sessionStorage.clear();
    proyServiceSpy = jasmine.createSpyObj('ProyectoService', [
      'getProyectos',
      'addProyecto',
      'updateProyecto',
      'deleteProyecto'
    ]);
    proyServiceSpy.getProyectos.and.returnValue(of([]));
    proyServiceSpy.addProyecto.and.callFake(p => of({ ...p, id: 77 }));
    proyServiceSpy.updateProyecto.and.callFake(p => of(p));
    proyServiceSpy.deleteProyecto.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      declarations: [ProyectoComponent],
      imports: [FormsModule],
      providers: [
        TokenService,
        { provide: ProyectoService, useValue: proyServiceSpy }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    tokenService = TestBed.inject(TokenService);
    fixture = TestBed.createComponent(ProyectoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  it('debe iniciar desplegado mostrando los proyectos y ocultando botones de ABM al publico', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelector('.proyecto-item')).not.toBeNull();
    expect(el.querySelector('.btn-agregar')).toBeNull();
  });

  it('debe ocultar y volver a mostrar los proyectos al alternar toggleCollapse()', () => {
    const el: HTMLElement = fixture.nativeElement;

    component.toggleCollapse();
    fixture.detectChanges();
    expect(component.isCollapsed).toBeTrue();
    expect(el.querySelector('.proyecto-item')).toBeNull();

    component.toggleCollapse();
    fixture.detectChanges();
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelector('.proyecto-item')).not.toBeNull();
  });

  it('debe permitir agregar, editar y borrar proyectos con ROLE_ADMIN', () => {
    tokenService.setToken('jwt-admin');
    tokenService.setAuthorities(['ROLE_ADMIN']);
    fixture.detectChanges();

    component.abrirModalAgregar();
    component.formItem = {
      id: 0,
      nombre: 'Portfolio Angular',
      descripcion: 'SPA con JWT',
      fecha: '2026',
      img: '',
      github: 'https://github.com/Giannoni-Ezequiel/FrontEnd-Portfolio',
      proyecto: ''
    };
    component.guardar();
    expect(proyServiceSpy.addProyecto).toHaveBeenCalled();

    const target = component.proyectos[0];
    component.abrirModalEditar(target);
    component.formItem.nombre = 'Portfolio Full Stack';
    component.guardar();
    expect(proyServiceSpy.updateProyecto).toHaveBeenCalled();

    component.confirmarEliminar(component.proyectos[0]);
    component.eliminar();
    expect(proyServiceSpy.deleteProyecto).toHaveBeenCalledWith(target.id);
  });
});
