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
  }
  getDropdownData(dropdownType: string) {
    const url = `${this.basedropdownUrl}?dropdownType=${dropdownType}`;
    return this.http.get(url);
  }
  onSubmit(data: any, displayData: any, remarksDetails: any): Observable<any> {
    console.log('data from service', data);
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: this.requestUrl,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_NEW_DISTRIBUTOR,
      remarks: FeatureCodeEnum.ADD_NEW_DISTRIBUTOR,
    };
    return this.tempRequestService.makeRequest(payload);
  }
}
