import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ExperienciaComponent } from './experiencia.component';

describe('ExperienciaComponent (Template: Seccion Plegable)', () => {
  let component: ExperienciaComponent;
  let fixture: ComponentFixture<ExperienciaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExperienciaComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ExperienciaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe iniciar desplegado mostrando la lista de experiencias', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component.isCollapsed).toBeFalse();
    expect(el.querySelector('.timeline')).not.toBeNull();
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
});
