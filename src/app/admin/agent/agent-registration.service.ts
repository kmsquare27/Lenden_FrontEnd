import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { BASE_URL, UserType } from 'src/app/shared/common/common.constant';

@Injectable({
  providedIn: 'root',
})
export class AgentRegistrationService {
  protected requestUrl: string;
  protected resourceUrl: string;
  protected resourceUrlDistributor: string;
  protected resourceUrlDSR: string;
  protected basedropdownUrl: string;
  protected basebankUrl: string;
  protected bankBranchUrl: string;

  constructor(
    protected http: HttpClient,

    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('user/onboard');
    this.requestUrl =
      this.applicationConfigService.getRequestUrlFor('user/onboard');
    this.resourceUrlDistributor = this.applicationConfigService.getEndpointFor(
      'user/list/distributor'
    );
    this.resourceUrlDSR = this.applicationConfigService.getEndpointFor(
      'user/list/distributor'
    );
    this.basedropdownUrl =
      this.applicationConfigService.getEndpointFor('meta/dropdown');
    this.basebankUrl =
      this.applicationConfigService.getEndpointFor('meta/bank/list');
    this.bankBranchUrl =
      this.applicationConfigService.getEndpointFor('meta/branches/list');
  }
  getDropdownData(dropdownType: string) {
    const url = `${this.basedropdownUrl}?dropdownType=${dropdownType}`;
    return this.http.get(url);
  }
  getBankList(): Observable<any> {
    console.log('Fetching bank list data');
    return this.http.get<any>(this.basebankUrl);
  }
  getBranches(bankName: string): Observable<any> {
    const fullUrl = `${this.bankBranchUrl}/${encodeURIComponent(bankName)}`;
    return this.http.get<any>(fullUrl);
  }
  getDistributorList(): Observable<any> {
    return this.http.get<any>(this.resourceUrlDistributor);
  }
  getDSRList(distributorWalletNo: string): Observable<any> {
    console.log('Selected Distributor Wallet No:', distributorWalletNo);
    const endpoint = `${this.resourceUrlDSR}/${distributorWalletNo}/dsrs`;
    return this.http.get<any>(endpoint);
  }

  onSubmit(data: any): Observable<any> {
    return this.http.post<any>(this.resourceUrl, data);
  }

  exportAgentOnboardingTemplate(): Observable<any> {
    return this.http.get(
      `${this.resourceUrl}/bulk/demo/export?userType=${UserType.AGENT}`,
      { responseType: 'arraybuffer' }
    );
  }

  bulkAgentOnboarding(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/bulk?userType=${UserType.AGENT}`,
      payload
    );
  }
  downloadBulkResult(url: string, token: string): Observable<any> {
    const baseUrl = BASE_URL;
    const fullUrl = baseUrl + url;
    return this.http.get(fullUrl, {
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }
}
