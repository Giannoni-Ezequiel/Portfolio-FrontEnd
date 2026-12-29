import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProyectoService } from './proyecto.service';
import { environment } from 'src/environments/environment';
import { Proyecto } from '../model/proyectos.interface';

describe('ProyectoService (Template: CRUD Proyectos)', () => {
  let service: ProyectoService;
  let httpMock: HttpTestingController;

  const mockProy: Proyecto = {
    id: 1,
    nombre: 'Portfolio Web',
    descripcion: 'SPA en Angular',
    fecha: '2026',
    img: '',
    github: '',
    proyecto: ''
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProyectoService]
    });
    service = TestBed.inject(ProyectoService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe consultar GET /proyectos/all y ejecutar POST, PUT y DELETE', () => {
    service.getProyectos().subscribe(list => expect(list.length).toBe(1));
    httpMock.expectOne(`${environment.apiBaseUrl}/proyectos/all`).flush([mockProy]);

    service.addProyecto(mockProy).subscribe();
    expect(httpMock.expectOne(`${environment.apiBaseUrl}/proyectos/add`).request.method).toBe('POST');

    service.updateProyecto(mockProy).subscribe();
    expect(httpMock.expectOne(`${environment.apiBaseUrl}/proyectos/update`).request.method).toBe('PUT');

    service.deleteProyecto(1).subscribe();
    expect(httpMock.expectOne(`${environment.apiBaseUrl}/proyectos/delete/1`).request.method).toBe('DELETE');
  });
});
