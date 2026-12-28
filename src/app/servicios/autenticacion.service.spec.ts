import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { AutenticacionService } from './autenticacion.service';
import { environment } from 'src/environments/environment';

describe('AutenticacionService', () => {
  let service: AutenticacionService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });
    service = TestBed.inject(AutenticacionService);
  });

  it('debe crearse apuntando a environment.apiAuthUrl', () => {
    expect(service).toBeTruthy();
    expect(service.url).toBe(`${environment.apiAuthUrl}/login`);
  });
});
