import { TestBed } from '@angular/core/testing';
import { TokenService } from './token.service';

describe('TokenService (Template: Sesion y Roles)', () => {
  let service: TokenService;

  beforeEach(() => {
    window.sessionStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenService);
  });

  afterEach(() => {
    window.sessionStorage.clear();
  });

  it('debe iniciar como visitante publico sin sesion ni rol admin', () => {
    expect(service.isLogged()).toBeFalse();
    expect(service.isAdmin()).toBeFalse();
    expect(service.getToken()).toBeNull();
    expect(service.getAuthorities()).toEqual([]);
  });

  it('debe almacenar token, usuario y reconocer ROLE_ADMIN (formato string)', () => {
    service.setToken('jwt-mock-token');
    service.setUserName('admin');
    service.setAuthorities(['ROLE_USER', 'ROLE_ADMIN']);

    expect(service.isLogged()).toBeTrue();
    expect(service.getUserName()).toBe('admin');
    expect(service.isAdmin()).toBeTrue();
  });

  it('debe reconocer ROLE_ADMIN cuando el backend envia objetos { authority }', () => {
    service.setToken('jwt-mock-token');
    service.setAuthorities([{ authority: 'ROLE_ADMIN' }]);

    expect(service.getAuthorities()).toContain('ROLE_ADMIN');
    expect(service.isAdmin()).toBeTrue();
  });

  it('no debe otorgar permisos de admin a un usuario autenticado con ROLE_USER', () => {
    service.setToken('jwt-user-token');
    service.setAuthorities(['ROLE_USER']);

    expect(service.isLogged()).toBeTrue();
    expect(service.isAdmin()).toBeFalse();
  });

  it('debe emitir cambios reactivos en isLogged$ e isAdmin$ al iniciar y cerrar sesion', () => {
    const adminStates: boolean[] = [];
    const sub = service.isAdmin$.subscribe(state => adminStates.push(state));

    service.setToken('jwt-admin');
    service.setAuthorities(['ROLE_ADMIN']);
    service.logOut();

    expect(adminStates).toContain(true);
    expect(adminStates[adminStates.length - 1]).toBeFalse();
    expect(service.isLogged()).toBeFalse();
    sub.unsubscribe();
  });
});
