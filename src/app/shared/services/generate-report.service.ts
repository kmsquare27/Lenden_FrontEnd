import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';

@Injectable({
  providedIn: 'root',
})
export class GenerateReportService {
  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService
  ) {}

  getDynamicReportDefinition(reportCode: string): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'report/dynamic-report/list'
    );
    return this.http.get(`${resourceUrl}?reportCode=${reportCode}`);
  }

  generateDynamicReport(payload: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor(
      'report/dynamic-report/generate'
    );
    return this.http.post<any>(url, payload);
  }

  getDynamicPaginationData(params: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor(
      'report/dynamic-pagination/data'
    );
    return this.http.get<any>(url, { params });
  }
}
