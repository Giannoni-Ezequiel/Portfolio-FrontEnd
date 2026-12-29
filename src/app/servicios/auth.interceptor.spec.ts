import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { interceptorProvider } from './auth.interceptor';
import { TokenService } from './token.service';
import { environment } from 'src/environments/environment';

describe('AuthInterceptor (Template: Seguridad JWT en Peticiones HTTP)', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let tokenService: TokenService;

  beforeEach(() => {
    window.sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [TokenService, interceptorProvider]
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    tokenService = TestBed.inject(TokenService);
  });

  afterEach(() => {
    httpMock.verify();
    window.sessionStorage.clear();
  });

  it('no debe adjuntar cabecera Authorization cuando el usuario es visitante publico', () => {
    http.get(`${environment.apiBaseUrl}/persona/all`).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/persona/all`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush([]);
  });

  it('debe adjuntar Authorization: Bearer <token> en endpoints protegidos de la API', () => {
    tokenService.setToken('token-admin-valido');

    http.put(`${environment.apiBaseUrl}/persona/update`, { id: 1 }).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/persona/update`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer token-admin-valido');
    req.flush({});
  });

  it('no debe adjuntar Authorization en el endpoint publico de login', () => {
    tokenService.setToken('token-previo');

    http.post(`${environment.apiAuthUrl}/login`, {}).subscribe();

    const req = httpMock.expectOne(`${environment.apiAuthUrl}/login`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });
});
