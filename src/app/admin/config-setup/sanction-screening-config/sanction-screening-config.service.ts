import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root',
})
export class SanctionScreeningConfigService {
  private resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'user/sanction-screening-config'
    );
  }

  getLatest(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/list`);
  }

  find(id: number): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${id}`);
  }

  create(config: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/create`, config);
  }

  updateVersion(config: any): Observable<any> {
    return this.http.put<any>(`${this.resourceUrl}/version`, config);
  }
}
