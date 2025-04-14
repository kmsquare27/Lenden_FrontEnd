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

  constructor(
    private http: HttpClient,
    private applicationService: ApplicationConfigService
  ) {
    this.disputeListUrl = this.applicationService.getEndpointFor(
      'user/complains/admin/list'
    );
    this.accountUrl = this.applicationService.getEndpointFor('admin/me');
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
}
