import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';

@Injectable({
  providedIn: 'root',
})
export class CustomerPendingListService {
  protected resourceUrl: string;
  protected approveUrl: string;

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'user/pending-kyc/all?userType=1'
    );
    this.approveUrl = this.applicationConfigService.getEndpointFor(
      'user/paper-kyc/check'
    );
  }

  getCustomerList(): Observable<any> {
    return this.http.get(this.resourceUrl);
  }
  approveCustomer(phoneNumber: string): Observable<any> {
    return this.http.patch(
      `${this.approveUrl}/${phoneNumber}?approved=true`,
      {}
    );
  }
}
