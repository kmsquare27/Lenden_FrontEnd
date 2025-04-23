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
  }

  getDisputes(queryModel: ComplainFilter): Observable<any> {
    const params: { [key: string]: string } = {};

    Object.entries(queryModel).forEach(([key, value]) => {
      if (value !== null && value !== undefined && value !== '') {
        params[key] = String(value); // ensure value is a string
      }
    });

    console.log('Query Params:', params); // debug: check if role appears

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
}
