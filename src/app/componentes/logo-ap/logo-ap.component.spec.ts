import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { LogoAPComponent } from './logo-ap.component';
import { TokenService } from 'src/app/servicios/token.service';

describe('LogoAPComponent (Template: Barra Superior Publica vs Sesion Admin)', () => {
  let component: LogoAPComponent;
  let fixture: ComponentFixture<LogoAPComponent>;
  let tokenService: TokenService;
  let router: Router;

  beforeEach(async () => {
    window.sessionStorage.clear();
    await TestBed.configureTestingModule({
      declarations: [LogoAPComponent],
      imports: [RouterTestingModule],
      providers: [TokenService]
    }).compileComponents();

    tokenService = TestBed.inject(TokenService);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    fixture = TestBed.createComponent(LogoAPComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  it('debe mostrar boton INGRESAR en la vista publica y navegar a /login', () => {
    const el: HTMLElement = fixture.nativeElement;
    const buttons = Array.from(el.querySelectorAll('button')).map(b => b.textContent?.trim());

    expect(buttons).toContain('INGRESAR');
    expect(buttons).not.toContain('SALIR');
    expect(el.querySelector('.badge')).toBeNull();

    component.login();
    expect(router.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('debe mostrar badge Admin y boton SALIR al iniciar sesion con ROLE_ADMIN', () => {
    tokenService.setToken('jwt-admin');
    tokenService.setAuthorities(['ROLE_ADMIN']);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    const buttons = Array.from(el.querySelectorAll('button')).map(b => b.textContent?.trim());

    expect(component.isLogged).toBeTrue();
    expect(component.isAdmin).toBeTrue();
    expect(el.querySelector('.badge')?.textContent).toContain('Admin');
    expect(buttons).toContain('SALIR');
  });

  it('debe limpiar la sesion y volver a vista publica al ejecutar logout()', () => {
    tokenService.setToken('jwt-admin');
    tokenService.setAuthorities(['ROLE_ADMIN']);
    fixture.detectChanges();

    component.logout();
    fixture.detectChanges();

    expect(tokenService.isLogged()).toBeFalse();
    expect(component.isLogged).toBeFalse();
    expect(component.isAdmin).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });
});
