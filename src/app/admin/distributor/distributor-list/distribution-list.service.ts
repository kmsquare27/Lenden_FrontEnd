import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';

@Injectable({
  providedIn: 'root',
})
export class DistributionListService {
  protected resourceUrl: string;
  protected approveUrl: string;

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'user/pending-kyc/all?userType=4'
    );
    this.approveUrl = this.applicationConfigService.getEndpointFor(
      'user/paper-kyc/check'
    );
  }

  getDistributorList(): Observable<any> {
    return this.http.get(this.resourceUrl);
  }
  approveDistributor(phoneNumber: string): Observable<any> {
    return this.http.patch(
      `${this.approveUrl}/${phoneNumber}?approved=true`,
      {}
    );
  }
}
