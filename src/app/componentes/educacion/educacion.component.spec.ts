import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { EducacionComponent } from './educacion.component';
import { EducacionService } from 'src/app/servicios/educacion.service';
import { TokenService } from 'src/app/servicios/token.service';

describe('EducacionComponent (Template: Seccion Plegable y ABM con ROLE_ADMIN)', () => {
  let component: EducacionComponent;
  let fixture: ComponentFixture<EducacionComponent>;
  let eduServiceSpy: jasmine.SpyObj<EducacionService>;
  let tokenService: TokenService;

  beforeEach(async () => {
    window.sessionStorage.clear();
    eduServiceSpy = jasmine.createSpyObj('EducacionService', [
      'getEducaciones',
      'addEducacion',
      'updateEducacion',
      'deleteEducacion'
    ]);
    eduServiceSpy.getEducaciones.and.returnValue(of([]));
    eduServiceSpy.addEducacion.and.callFake(edu => of({ ...edu, id: 88 }));
    eduServiceSpy.updateEducacion.and.callFake(edu => of(edu));
    eduServiceSpy.deleteEducacion.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      declarations: [EducacionComponent],
      imports: [FormsModule],
      providers: [
        TokenService,
        { provide: EducacionService, useValue: eduServiceSpy }
      ]
    }).compileComponents();

    tokenService = TestBed.inject(TokenService);
    fixture = TestBed.createComponent(EducacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  it('debe iniciar desplegado y ocultar acciones de edicion en vista publica', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelector('.timeline')).not.toBeNull();
    expect(el.querySelector('.btn-agregar')).toBeNull();
  });

  it('debe alternar el estado colapsado con toggleCollapse()', () => {
    const el: HTMLElement = fixture.nativeElement;

    component.toggleCollapse();
    fixture.detectChanges();
    expect(component.isCollapsed).toBeTrue();
    expect(el.querySelector('.timeline')).toBeNull();

    component.toggleCollapse();
    fixture.detectChanges();
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelector('.timeline')).not.toBeNull();
  });

  it('debe permitir agregar, editar y borrar estudios con ROLE_ADMIN', () => {
    tokenService.setToken('jwt-admin');
    tokenService.setAuthorities(['ROLE_ADMIN']);
    fixture.detectChanges();

    component.abrirModalAgregar();
    component.formItem = {
      id: 0,
      titulo: 'Diplomatura Cloud',
      lugar: 'UTN',
      fecha_inicio: '2025',
      fecha_fin: '2026',
      img: '',
      descripcion: ''
    };
    component.guardar();
    expect(eduServiceSpy.addEducacion).toHaveBeenCalled();

    const target = component.educaciones[0];
    component.abrirModalEditar(target);
    component.formItem.titulo = 'Diplomatura Cloud Computing';
    component.guardar();
    expect(eduServiceSpy.updateEducacion).toHaveBeenCalled();

    component.confirmarEliminar(component.educaciones[0]);
    component.eliminar();
    expect(eduServiceSpy.deleteEducacion).toHaveBeenCalledWith(target.id);
  });
});
