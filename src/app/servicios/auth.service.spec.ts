import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { AuthService } from './auth.service';
import { environment } from 'src/environments/environment';
import { LoginUsuario } from '../model/login.usuario';
import { NuevoUsuario } from '../model/nuevo-usuario';
import { Jwt } from '../model/jwt.dto';

describe('AuthService (Template: Endpoints de Autenticacion y Variables de Entorno)', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe enviar POST a environment.apiAuthUrl/login y retornar el JWT', () => {
    const credenciales = new LoginUsuario('admin', 'secret123');
    const mockJwt: Jwt = {
      token: 'jwt-123',
      type: 'Bearer',
      nombreUsuario: 'admin',
      authorities: ['ROLE_ADMIN']
    };

    service.login(credenciales).subscribe(res => {
      expect(res.token).toBe('jwt-123');
      expect(res.authorities).toContain('ROLE_ADMIN');
    });

    const req = httpMock.expectOne(`${environment.apiAuthUrl}/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(credenciales);
    req.flush(mockJwt);
  });

  it('debe enviar POST a environment.apiAuthUrl/nuevo para registrar usuario', () => {
    const nuevo = new NuevoUsuario('Ezequiel', 'ezequiel', 'egiannoni@frba.utn.edu.ar', 'secret123');

    service.nuevo(nuevo).subscribe(res => {
      expect(res).toBeTruthy();
    });

    const req = httpMock.expectOne(`${environment.apiAuthUrl}/nuevo`);
    expect(req.request.method).toBe('POST');
    req.flush({ mensaje: 'Usuario guardado' });
  });
});
