import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { HysComponent } from './hys.component';
import { HysService } from 'src/app/servicios/hys.service';
import { TokenService } from 'src/app/servicios/token.service';

describe('HysComponent (Template: Seccion Plegable y ABM de Skills con ROLE_ADMIN)', () => {
  let component: HysComponent;
  let fixture: ComponentFixture<HysComponent>;
  let hysServiceSpy: jasmine.SpyObj<HysService>;
  let tokenService: TokenService;

  beforeEach(async () => {
    window.sessionStorage.clear();
    hysServiceSpy = jasmine.createSpyObj('HysService', [
      'getSkills',
      'addSkill',
      'updateSkill',
      'deleteSkill'
    ]);
    hysServiceSpy.getSkills.and.returnValue(of([]));
    hysServiceSpy.addSkill.and.callFake(s => of({ ...s, id: 66 }));
    hysServiceSpy.updateSkill.and.callFake(s => of(s));
    hysServiceSpy.deleteSkill.and.returnValue(of(undefined));

    await TestBed.configureTestingModule({
      declarations: [HysComponent],
      imports: [FormsModule],
      providers: [
        TokenService,
        { provide: HysService, useValue: hysServiceSpy }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    tokenService = TestBed.inject(TokenService);
    fixture = TestBed.createComponent(HysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  it('debe iniciar desplegado mostrando las skills y ocultando botones de ABM al publico', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelectorAll('circle-progress').length).toBeGreaterThan(0);
    expect(el.querySelector('.btn-agregar')).toBeNull();
  });

  it('debe plegar y desplegar los indicadores al ejecutar toggleCollapse()', () => {
    const el: HTMLElement = fixture.nativeElement;

    component.toggleCollapse();
    fixture.detectChanges();
    expect(component.isCollapsed).toBeTrue();
    expect(el.querySelectorAll('circle-progress').length).toBe(0);

    component.toggleCollapse();
    fixture.detectChanges();
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelectorAll('circle-progress').length).toBeGreaterThan(0);
  });

  it('debe permitir agregar, editar y borrar skills con ROLE_ADMIN', () => {
    tokenService.setToken('jwt-admin');
    tokenService.setAuthorities(['ROLE_ADMIN']);
    fixture.detectChanges();

    component.abrirModalAgregar();
    component.formItem = {
      id: 0,
      hys: 'Spring Boot',
      porcentaje: 85,
      img: 'assets/SpringBoot.jpg'
    };
    component.guardar();
    expect(hysServiceSpy.addSkill).toHaveBeenCalled();

    const target = component.skills[component.skills.length - 1];
    component.abrirModalEditar(target);
    component.formItem.porcentaje = 95;
    component.guardar();
    expect(hysServiceSpy.updateSkill).toHaveBeenCalled();

    component.confirmarEliminar(target);
    component.eliminar();
    expect(hysServiceSpy.deleteSkill).toHaveBeenCalledWith(target.id);
  });
});
