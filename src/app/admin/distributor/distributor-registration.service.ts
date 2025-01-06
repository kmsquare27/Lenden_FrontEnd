import { Injectable } from '@angular/core';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class DistributorRegistrationService {
  protected requestUrl: string;
  protected resourceUrl: string;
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
    this.basedropdownUrl =
      this.applicationConfigService.getEndpointFor('meta/dropdown');
    this.basebankUrl =
      this.applicationConfigService.getEndpointFor('meta/bank/list');
    this.bankBranchUrl =
      this.applicationConfigService.getEndpointFor('meta/branches/list');
  }
  getDropdownData(dropdownType: string) {
    console.log('calling drop down data');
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
  onSubmit(data: any): Observable<any> {
    return this.http.post<any>(this.resourceUrl, data);
  }
}
