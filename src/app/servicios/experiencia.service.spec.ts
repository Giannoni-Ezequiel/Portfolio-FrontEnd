import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ExperienciaService } from './experiencia.service';
import { environment } from 'src/environments/environment';
import { Experiencia } from '../model/experiencia.interface';

describe('ExperienciaService (Template: CRUD Experiencia)', () => {
  let service: ExperienciaService;
  let httpMock: HttpTestingController;

  const mockExp: Experiencia = {
    id: 1,
    cargo: 'Full Stack Developer',
    nombre_empresa: 'Tech Corp',
    fecha_inicio: '2023',
    fecha_fin: 'Actualidad',
    descripcion: 'Desarrollo Angular y Spring Boot'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ExperienciaService]
    });
    service = TestBed.inject(ExperienciaService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe consultar GET /experiencia/all', () => {
    service.getExperiencias().subscribe(list => expect(list.length).toBe(1));
    const req = httpMock.expectOne(`${environment.apiBaseUrl}/experiencia/all`);
    expect(req.request.method).toBe('GET');
    req.flush([mockExp]);
  });

  it('debe enviar POST /experiencia/add, PUT /experiencia/update y DELETE /experiencia/delete/:id', () => {
    service.addExperiencia(mockExp).subscribe();
    const postReq = httpMock.expectOne(`${environment.apiBaseUrl}/experiencia/add`);
    expect(postReq.request.method).toBe('POST');
    postReq.flush(mockExp);

    service.updateExperiencia(mockExp).subscribe();
    const putReq = httpMock.expectOne(`${environment.apiBaseUrl}/experiencia/update`);
    expect(putReq.request.method).toBe('PUT');
    putReq.flush(mockExp);

    service.deleteExperiencia(1).subscribe();
    const delReq = httpMock.expectOne(`${environment.apiBaseUrl}/experiencia/delete/1`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);
  });
});
