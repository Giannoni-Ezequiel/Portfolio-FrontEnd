import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { IniciarSesionComponent } from './iniciar-sesion.component';
import { AuthService } from '../../servicios/auth.service';
import { TokenService } from '../../servicios/token.service';

describe('IniciarSesionComponent (Template: Flujo de Login y Asignacion de Rol)', () => {
  let component: IniciarSesionComponent;
  let fixture: ComponentFixture<IniciarSesionComponent>;
  let authServiceSpy: jasmine.SpyObj<AuthService>;
  let tokenService: TokenService;
  let router: Router;

  beforeEach(async () => {
    window.sessionStorage.clear();
    authServiceSpy = jasmine.createSpyObj('AuthService', ['login']);

    await TestBed.configureTestingModule({
      declarations: [IniciarSesionComponent],
      imports: [FormsModule, RouterTestingModule],
      providers: [
        TokenService,
        { provide: AuthService, useValue: authServiceSpy }
      ]
    }).compileComponents();

    tokenService = TestBed.inject(TokenService);
    router = TestBed.inject(Router);
    spyOn(router, 'navigate');

    fixture = TestBed.createComponent(IniciarSesionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  it('debe crear el componente en estado no autenticado', () => {
    expect(component).toBeTruthy();
    expect(component.isLogged).toBeFalse();
  });

  it('debe guardar token, usuario y ROLE_ADMIN al iniciar sesion exitosamente y redirigir al home', () => {
    authServiceSpy.login.and.returnValue(of({
      token: 'jwt-admin-token',
      type: 'Bearer',
      nombreUsuario: 'admin',
      authorities: ['ROLE_ADMIN']
    }));

    component.nombreUsuario = 'admin';
    component.password = 'admin123';
    component.onLogin();

    expect(component.isLogged).toBeTrue();
    expect(component.isLoginFail).toBeFalse();
    expect(tokenService.isAdmin()).toBeTrue();
    expect(router.navigate).toHaveBeenCalledWith(['/']);
  });

  it('debe marcar isLoginFail en true cuando las credenciales son invalidas', () => {
    authServiceSpy.login.and.returnValue(
      throwError(() => ({ error: { message: 'Credenciales inválidas' } }))
    );

    component.nombreUsuario = 'usuario';
    component.password = 'incorrecta';
    component.onLogin();

    expect(component.isLogged).toBeFalse();
    expect(component.isLoginFail).toBeTrue();
    expect(tokenService.isAdmin()).toBeFalse();
  });

  it('debe volver a la vista publica al ejecutar home()', () => {
    component.home();
    expect(router.navigate).toHaveBeenCalledWith(['']);
  });
});
