import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root'
})
export class TermsConditionService {

  resourceUrl: any;
  requestUrl: any

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('meta/terms-and-conditions');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('meta/terms-and-conditions');
  }

  find(instructionCode: any, userType: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${userType}/${instructionCode}`, { observe: 'response' });
  }

  query(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`, { observe: 'response' });
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/create`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TERMS_CONDITION,
      remarks: FeatureCodeEnum.ADD_TERMS_CONDITION
    }
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/${data.userType}/${data.instructionCode}/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TERMS_CONDITION,
      remarks: FeatureCodeEnum.EDIT_TERMS_CONDITION
    }
    return this.tempRequestService.makeRequest(payload);
  }

  delete(userType: any, instructionCode: any): Observable<any> {
    const payload = {
      url: `${this.requestUrl}/${userType}/${instructionCode}/delete`,
      actionType: ActionTypeEnum.GET,
      featureCode: FeatureCodeEnum.DELETE_TERMS_CONDITION,
      remarks: FeatureCodeEnum.DELETE_TERMS_CONDITION
    }
    return this.tempRequestService.makeRequest(payload);
  }
}
