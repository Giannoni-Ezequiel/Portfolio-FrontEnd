import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HysComponent } from './hys.component';

describe('HysComponent (Template: Seccion Plegable de Hard & Soft Skills)', () => {
  let component: HysComponent;
  let fixture: ComponentFixture<HysComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HysComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(HysComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe iniciar desplegado mostrando los indicadores de skills', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelectorAll('circle-progress').length).toBeGreaterThan(0);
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
});
