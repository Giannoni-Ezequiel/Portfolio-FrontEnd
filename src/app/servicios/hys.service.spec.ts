import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { HysService } from './hys.service';
import { environment } from 'src/environments/environment';
import { HyS } from '../model/hys.interface';

describe('HysService (Template: CRUD Hard & Soft Skills)', () => {
  let service: HysService;
  let httpMock: HttpTestingController;

  const mockSkill: HyS = {
    id: 1,
    nombre: 'Spring Boot',
    porcentaje: 80,
    img: 'assets/SpringBoot.jpg'
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [HysService]
    });
    service = TestBed.inject(HysService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('debe consultar GET /hys/lista y ejecutar POST, PUT y DELETE', () => {
    service.getSkills().subscribe(list => expect(list.length).toBe(1));
    httpMock.expectOne(`${environment.apiBaseUrl}/hys/lista`).flush([mockSkill]);

    service.addSkill(mockSkill).subscribe();
    expect(httpMock.expectOne(`${environment.apiBaseUrl}/hys/create`).request.method).toBe('POST');

    service.updateSkill(mockSkill).subscribe();
    expect(httpMock.expectOne(`${environment.apiBaseUrl}/hys/update/1`).request.method).toBe('PUT');

    service.deleteSkill(1).subscribe();
    expect(httpMock.expectOne(`${environment.apiBaseUrl}/hys/delete/1`).request.method).toBe('DELETE');
  });
});
