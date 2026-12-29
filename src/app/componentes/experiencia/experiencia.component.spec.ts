import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { ExperienciaComponent } from './experiencia.component';
import { ExperienciaService } from 'src/app/servicios/experiencia.service';
import { TokenService } from 'src/app/servicios/token.service';

describe('ExperienciaComponent (Template: Seccion Plegable y ABM con ROLE_ADMIN)', () => {
  let component: ExperienciaComponent;
  let fixture: ComponentFixture<ExperienciaComponent>;
  let expServiceSpy: jasmine.SpyObj<ExperienciaService>;
  let tokenService: TokenService;

  beforeEach(async () => {
    window.sessionStorage.clear();
    expServiceSpy = jasmine.createSpyObj('ExperienciaService', [
      'getExperiencias',
      'addExperiencia',
      'updateExperiencia',
      'deleteExperiencia'
    ]);
    expServiceSpy.getExperiencias.and.returnValue(of([]));
    expServiceSpy.addExperiencia.and.callFake(exp => of({ ...exp, id: 99 }));
    expServiceSpy.updateExperiencia.and.callFake(exp => of(exp));
    expServiceSpy.deleteExperiencia.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      declarations: [ExperienciaComponent],
      imports: [FormsModule],
      providers: [
        TokenService,
        { provide: ExperienciaService, useValue: expServiceSpy }
      ]
    }).compileComponents();

    tokenService = TestBed.inject(TokenService);
    fixture = TestBed.createComponent(ExperienciaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  it('debe iniciar desplegado y ocultar botones de ABM en vista publica', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelector('.timeline')).not.toBeNull();
    expect(el.querySelector('.btn-agregar')).toBeNull();
    expect(el.querySelector('.btn-editar')).toBeNull();
    expect(el.querySelector('.btn-borrar')).toBeNull();
  });

  it('debe plegar y desplegar el contenido al hacer clic en el encabezado', () => {
    const el: HTMLElement = fixture.nativeElement;
    const header = el.querySelector('.seccion-header') as HTMLElement;

    header.click();
    fixture.detectChanges();
    expect(component.isCollapsed).toBeTrue();
    expect(el.querySelector('.timeline')).toBeNull();

    header.click();
    fixture.detectChanges();
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelector('.timeline')).not.toBeNull();
  });

  it('debe permitir agregar, editar y borrar experiencias al iniciar sesion con ROLE_ADMIN', () => {
    tokenService.setToken('jwt-admin');
    tokenService.setAuthorities(['ROLE_ADMIN']);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.btn-agregar')).not.toBeNull();

    // Agregar
    component.abrirModalAgregar();
    component.formItem = {
      id: 0,
      cargo: 'Backend Developer',
      nombre_empresa: 'Acme',
      fecha_inicio: '2024',
      fecha_fin: '2026',
      descripcion: 'APIs REST'
    };
    component.guardar();
    expect(expServiceSpy.addExperiencia).toHaveBeenCalled();
    expect(component.experiencias.some(e => e.cargo === 'Backend Developer')).toBeTrue();

    // Editar
    const target = component.experiencias[0];
    component.abrirModalEditar(target);
    component.formItem.cargo = 'Senior Backend Developer';
    component.guardar();
    expect(expServiceSpy.updateExperiencia).toHaveBeenCalled();
    expect(component.experiencias[0].cargo).toBe('Senior Backend Developer');

    // Borrar
    component.confirmarEliminar(component.experiencias[0]);
    component.eliminar();
    expect(expServiceSpy.deleteExperiencia).toHaveBeenCalledWith(target.id);
  });
});
