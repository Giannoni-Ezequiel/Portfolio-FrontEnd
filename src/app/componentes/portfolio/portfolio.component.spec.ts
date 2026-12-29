import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PortfolioComponent } from './portfolio.component';

describe('PortfolioComponent', () => {
  let component: PortfolioComponent;
  let fixture: ComponentFixture<PortfolioComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PortfolioComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(PortfolioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and render all public portfolio sections', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(component).toBeTruthy();
    expect(el.querySelector('app-header')).not.toBeNull();
    expect(el.querySelector('app-acerca-de')).not.toBeNull();
    expect(el.querySelector('app-experiencia')).not.toBeNull();
    expect(el.querySelector('app-educacion')).not.toBeNull();
    expect(el.querySelector('app-proyecto')).not.toBeNull();
    expect(el.querySelector('app-hys')).not.toBeNull();
    expect(el.querySelector('app-footer')).not.toBeNull();
  });
});
