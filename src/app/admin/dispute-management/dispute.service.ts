import { CommonService } from 'src/app/shared/services/common.service';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { ComplainFilter } from './dispute-management.model';
import { AccountResponse } from './dispute-management.model';

@Injectable({
  providedIn: 'root',
})
export class DisputeService {
  private disputeListUrl: string;
  private accountUrl: string;
  private getProblemsUrl: string;

  private getServiceCategory: string;
  private submitComplaintUrl: string;
  private updateStatus: string;
  private exportComplainList: string;

  constructor(
    private http: HttpClient,
    private applicationService: ApplicationConfigService,
    private commonService: CommonService
  ) {
    this.disputeListUrl = this.applicationService.getEndpointFor(
      'admin/complains/admin/list'
    );
    this.accountUrl = this.applicationService.getEndpointFor('admin/me');
    this.getProblemsUrl = this.applicationService.getEndpointFor(
      'user/complains/category'
    );
    this.getServiceCategory = this.applicationService.getEndpointFor(
      'charge-and-fee/transaction-config/transaction-feature-list'
    );
    this.submitComplaintUrl = this.applicationService.getEndpointFor(
      'user/complains/create'
    );
    this.updateStatus = this.applicationService.getEndpointFor(
      'user/complains/update'
    );
    this.exportComplainList = this.applicationService.getEndpointFor(
      'admin/complains/admin/list/export'
    );
  }

  getDisputes(queryModel: ComplainFilter): Observable<any> {
    const params = this.commonService.toQueryString(queryModel);
    const url = params ? `${this.disputeListUrl}?${params}` : this.disputeListUrl;
    return this.http.get(url);
  }

  fetchAccount(): Observable<AccountResponse> {
    return this.http.get<AccountResponse>(this.accountUrl);
  }
  getProblemCategories(): Observable<any> {
    return this.http.get(this.getProblemsUrl);
  }
  getServiceCategories(): Observable<any> {
    return this.http.get(this.getServiceCategory);
  }

  submitComplaint(formData: FormData): Observable<any> {
    return this.http.post(this.submitComplaintUrl, formData);
  }
  updateComplaint(payload: any): Observable<any> {
    return this.http.put(this.updateStatus, payload);
  }

  exportDisputes(params: any) {
    return this.http.get(`${this.exportComplainList}`, {
      params: params,
      responseType: 'blob',
    });
  }
}
