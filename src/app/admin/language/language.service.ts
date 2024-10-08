import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { ILanguage } from './language.model';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {
  resourceUrl: any;
  requestUrl: any;
  userTypes: any = {
    'customer': 'active',
    'merchant': 'merchant'
  };

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('meta/languages');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('meta/languages');
  }

  find(id: string, type: any): Observable<any> {
    if (type === 'merchant') {
      return this.http.get<ILanguage>(`${this.resourceUrl}/merchant/findby/${id}`, { observe: 'response' });
    } else {
      return this.http.get<ILanguage>(`${this.resourceUrl}/findby/${id}`, { observe: 'response' });
    }
  }

  query(type: any, query?: any): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    if (type === 'customer') {
      return this.http.get<ILanguage[]>(`${this.resourceUrl}/active?${options}`);
    } else {
      return this.http.get<ILanguage[]>(`${this.resourceUrl}/merchant/all?${options}`);
    }
  }

  create(data: any, userType: string, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}${userType === 'merchant' ? '/merchant' : ''}/add`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_LANGUAGE,
      remarks: 'ADD_LANGUAGE'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: any, userType: string, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}${userType === 'merchant' ? '/merchant' : ''}/update/${data.id}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_LANGUAGE,
      remarks: 'EDIT_LANGUAGE'
    }
    return this.tempRequestService.makeRequest(payload);
  }
}
