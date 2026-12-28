import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EducacionService } from './educacion.service';
import { environment } from 'src/environments/environment';
import { Educacion } from '../model/educacion.interface';

describe('EducacionService (Template: CRUD Educacion)', () => {
  let service: EducacionService;
  let httpMock: HttpTestingController;

  const mockEdu: Educacion = {
    id: 1,
    titulo: 'Ingeniería en Sistemas',
    lugar: 'UTN',
    fecha_inicio: '2021',
    fecha_fin: '2025',
    img: '',
    descripcion: ''
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EducacionService]
    });
    service = TestBed.inject(EducacionService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe consultar GET /educacion/all y ejecutar POST, PUT y DELETE', () => {
    service.getEducaciones().subscribe(list => expect(list.length).toBe(1));
    httpMock.expectOne(`${environment.apiBaseUrl}/educacion/all`).flush([mockEdu]);

    service.addEducacion(mockEdu).subscribe();
    expect(httpMock.expectOne(`${environment.apiBaseUrl}/educacion/add`).request.method).toBe('POST');

    service.updateEducacion(mockEdu).subscribe();
    expect(httpMock.expectOne(`${environment.apiBaseUrl}/educacion/update`).request.method).toBe('PUT');

    service.deleteEducacion(1).subscribe();
    expect(httpMock.expectOne(`${environment.apiBaseUrl}/educacion/delete/1`).request.method).toBe('DELETE');
  });
});
