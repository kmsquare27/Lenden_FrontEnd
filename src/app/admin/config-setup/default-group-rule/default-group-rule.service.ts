import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IDefaultGroupRuleFilter } from './default-group-rule.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Injectable({
  providedIn: 'root',
})
export class DefaultGroupRuleService {
  private resourceUrl: string;
  private categoryUrl: string;
  private typeUrl: string;
  private subtypeUrl: string;
  private groupUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('charge-and-fee/groupDefaultRule');
    this.categoryUrl =
      this.applicationConfigService.getEndpointFor('user/merchant/category');
    this.typeUrl =
      this.applicationConfigService.getEndpointFor('user/merchant/type');
    this.subtypeUrl =
      this.applicationConfigService.getEndpointFor('user/merchant/subtype');
    this.groupUrl =
      this.applicationConfigService.getEndpointFor('charge-and-fee/group');
  }

  create(rule: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/save`, rule);
  }

  update(rule: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/update`, rule);
  }

  find(id: number): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${id}`);
  }

  query(filter?: IDefaultGroupRuleFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(filter) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  list(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/list`);
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.resourceUrl}/details/${id}`);
  }

  // Dropdown data loading methods
  getMerchantCategories(): Observable<any> {
    return this.http.get<any>(`${this.categoryUrl}/list`);
  }

  getMerchantTypes(): Observable<any> {
    return this.http.get<any>(`${this.typeUrl}/list`);
  }

  getMerchantSubtypes(): Observable<any> {
    return this.http.get<any>(`${this.subtypeUrl}/list`);
  }

  getGroupsByUserType(userType: number): Observable<any> {
    return this.http.get<any>(`${this.groupUrl}/userTypeGroupList/${userType}`);
  }

  makeRequestCreateRule(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/groupDefaultRule/save`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_GROUP,
      remarks: 'New default group rule creation.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestUpdateRule(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/groupDefaultRule/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_GROUP,
      remarks: 'Default group rule update.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestDeleteRule(id: number, data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/groupDefaultRule/details/${id}`,
      actionType: ActionTypeEnum.DELETE,
      featureCode: FeatureCodeEnum.DELETE_DEFAULT_GROUP_RULE,
      remarks: 'Default group rule delete request.'
    }
    return this.tempRequestService.makeRequest(payload);
  }
}
