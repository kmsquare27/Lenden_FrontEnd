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
    private applicationService: ApplicationConfigService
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
    const params: { [key: string]: string } = {};

    // Add required parameters
    params['pageNumber'] = String(queryModel.pageNumber || 1);
    params['pageSize'] = String(queryModel.pageSize || 10);
    params['sortBy'] = 'id';
    params['sortOrder'] = 'desc';

    // Add optional parameters if they exist
    if (queryModel.complainStatus) {
      params['complainStatus'] = String(queryModel.complainStatus);
    }

    if (queryModel.fromDate) {
      params['fromDate'] = String(queryModel.fromDate);
    }
    if (queryModel.toDate) {
      params['toDate'] = String(queryModel.toDate);
    }

    // Add search parameters
    if (queryModel.complainRefNo) {
      params['complainRefNo'] = queryModel.complainRefNo;
    }
    if (queryModel.transactionRefNo) {
      params['transactionRefNo'] = queryModel.transactionRefNo;
    }

    console.log('Final API Params:', params);
    return this.http.get(this.disputeListUrl, { params });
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
