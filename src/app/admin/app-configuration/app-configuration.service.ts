import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfig } from './app-configuration.model';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AppConfigurationService {
  private apiUrl = `${environment.baseUrl}/config`;

  constructor(private http: HttpClient) { }

  getAppConfigs(): Observable<AppConfig[]> {
    return this.http.get<AppConfig[]>(`${this.apiUrl}/all`);
  }

  getAppConfigById(id: number): Observable<AppConfig> {
    return this.http.get<AppConfig>(`${this.apiUrl}/${id}`);
  }

  createAppConfig(appConfig: AppConfig): Observable<AppConfig> {
    return this.http.post<AppConfig>(`${this.apiUrl}/create`, appConfig);
  }

  updateAppConfig(id: number, appConfig: AppConfig): Observable<AppConfig> {
    return this.http.put<AppConfig>(`${this.apiUrl}/update/${id}`, appConfig);
  }
}
