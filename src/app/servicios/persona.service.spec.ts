import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { PersonaService } from './persona.service';
import { environment } from 'src/environments/environment';
import { Persona } from '../model/persona.interface';

describe('PersonaService (Template: CRUD de Perfil contra environment.apiBaseUrl)', () => {
  let service: PersonaService;
  let httpMock: HttpTestingController;

  const mockPersona: Persona = {
    id: 1,
    nombre: 'Ezequiel',
    apellido: 'Giannoni',
    titulo: 'Full Stack Developer Jr',
    domicilio: 'Buenos Aires',
    telefono: '123456',
    correo: 'egiannoni@frba.utn.edu.ar',
    sobre_mi: 'Perfil profesional',
    img: 'assets/Ezequiel Giannoni 3.jpg'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [PersonaService]
    });
    service = TestBed.inject(PersonaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe obtener la lista de personas (GET /persona/ver)', () => {
    service.getPersonas().subscribe(personas => {
      expect(personas.length).toBe(1);
      expect(personas[0].nombre).toBe('Ezequiel');
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/persona/ver`);
    expect(req.request.method).toBe('GET');
    req.flush([mockPersona]);
  });

  it('debe crear una persona (POST /persona/crear)', () => {
    service.addPersona(mockPersona).subscribe(persona => {
      expect(persona).toEqual(mockPersona);
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/persona/crear`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(mockPersona);
    req.flush(mockPersona);
  });

  it('debe actualizar una persona (PUT /persona/update)', () => {
    const actualizada = { ...mockPersona, titulo: 'Senior Developer' };

    service.updatePersona(actualizada).subscribe(persona => {
      expect(persona.titulo).toBe('Senior Developer');
    });

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/persona/update`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(actualizada);
    req.flush(actualizada);
  });

  it('debe eliminar una persona por ID (DELETE /persona/delete/:id)', () => {
    service.deletePersona(1).subscribe();

    const req = httpMock.expectOne(`${environment.apiBaseUrl}/persona/delete/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});
