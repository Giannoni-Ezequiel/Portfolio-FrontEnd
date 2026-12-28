import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProyectoComponent } from './proyecto.component';

describe('ProyectoComponent (Template: Seccion Plegable de Proyectos)', () => {
  let component: ProyectoComponent;
  let fixture: ComponentFixture<ProyectoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProyectoComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ProyectoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe iniciar desplegado mostrando los proyectos realizados', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelector('.proyecto-item')).not.toBeNull();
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
});
