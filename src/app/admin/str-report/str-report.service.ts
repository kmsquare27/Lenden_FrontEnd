import { CommonService } from 'src/app/shared/services/common.service';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { STRReportFilter, AccountResponse } from './str-report.model';

@Injectable({
  providedIn: 'root',
})
export class STRReportService {
  private strReportListUrl: string;
  private accountUrl: string;
  private updateStatusUrl: string;
  private exportSTRListUrl: string;
  private strDetailsUrl: string;

  constructor(
    private http: HttpClient,
    private applicationService: ApplicationConfigService,
    private commonService: CommonService
  ) {
    // TODO: Replace with actual endpoints when available
    this.strReportListUrl = this.applicationService.getEndpointFor(
      'user/str-sar/admin/list'
    );
    this.accountUrl = this.applicationService.getEndpointFor('admin/me');
    this.updateStatusUrl = this.applicationService.getEndpointFor(
      'user/str-sar/admin/update'
    );
    this.exportSTRListUrl = this.applicationService.getEndpointFor(
      'admin/str-reports/export'
    );
    this.strDetailsUrl = this.applicationService.getEndpointFor(
      'user/str-sar/details'
    );
  }

  getSTRReports(queryModel: STRReportFilter): Observable<any> {
    const params = this.commonService.toQueryString(queryModel);
    const url = params
      ? `${this.strReportListUrl}?${params}`
      : this.strReportListUrl;
    return this.http.get(url);
  }

  fetchAccount(): Observable<AccountResponse> {
    return this.http.get<AccountResponse>(this.accountUrl);
  }

  updateSTRReport(payload: any): Observable<any> {
    return this.http.put(this.updateStatusUrl, payload);
  }

  exportSTRReports(params: any): Observable<Blob> {
    return this.http.get(this.exportSTRListUrl, {
      params: params,
      responseType: 'blob',
    });
  }

  getSTRDetails(id: string): Observable<any> {
    return this.http.get(`${this.strDetailsUrl}/${id}`);
  }
}
