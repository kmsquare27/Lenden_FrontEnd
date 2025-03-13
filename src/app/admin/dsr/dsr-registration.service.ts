import { Injectable } from '@angular/core';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { UserType } from 'src/app/shared/common/common.constant';


@Injectable({
  providedIn: 'root',
})
export class DsrRegistrationService {
  protected requestUrl: string;
  protected resourceUrl: string;
  protected resourceUrlDistributor: string;
  protected basedropdownUrl: string;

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
    this.basedropdownUrl =
      this.applicationConfigService.getEndpointFor('meta/dropdown');
  }
  getDropdownData(dropdownType: string) {
    console.log('calling drop down data');
    const url = `${this.basedropdownUrl}?dropdownType=${dropdownType}`;
    return this.http.get(url);
  }

  getDistributorList(): Observable<any> {
    return this.http.get<any>(this.resourceUrlDistributor);
  }
  onSubmit(data: any): Observable<any> {
    return this.http.post<any>(this.resourceUrl, data);
  }

  exportDSROnboardingTemplate(): Observable<any> {
    return this.http.get(
      `${this.resourceUrl}/bulk/demo/export?userType=${UserType.DSR}`,
      { responseType: 'arraybuffer' }
    );
  }

  bulkDSROnboarding(payload: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/bulk?userType=${UserType.DSR}`, payload);
  }
}
