import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EducacionComponent } from './educacion.component';

describe('EducacionComponent (Template: Seccion Plegable)', () => {
  let component: EducacionComponent;
  let fixture: ComponentFixture<EducacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EducacionComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(EducacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe iniciar desplegado mostrando el historial educativo', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelector('.timeline')).not.toBeNull();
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
});
