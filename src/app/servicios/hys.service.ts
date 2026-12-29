import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { HyS } from '../model/hys.interface';

@Injectable({
  providedIn: 'root'
})
export class HysService {
  private apiServerUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  public getSkills(): Observable<HyS[]> {
    return this.http.get<HyS[]>(`${this.apiServerUrl}/hys/lista`);
  }

  public addSkill(skill: HyS): Observable<HyS> {
    return this.http.post<HyS>(`${this.apiServerUrl}/hys/create`, skill);
  }

  public updateSkill(skill: HyS): Observable<HyS> {
    return this.http.put<HyS>(`${this.apiServerUrl}/hys/update/${skill.id}`, skill);
  }

  public deleteSkill(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiServerUrl}/hys/delete/${id}`);
  }
}
