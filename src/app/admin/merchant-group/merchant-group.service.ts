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
export class MerchantGroupService {

  resourceUrl: any;
  requestUrl: any;
  menuUrl: any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('merchant-charge-and-fee/group');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('merchant-charge-and-fee/group');
    this.menuUrl = this.applicationConfigService.getEndpointFor('merchant-bulk-disbursement/menu-permission/group-wise');
  }

  find(groupCode: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${groupCode}`, { observe: 'response' });
  }

  query(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`, { observe: 'response' });
  }

  groupFeatures(groupCode: any): Observable<any> {
    const endpoint = this.applicationConfigService.getEndpointFor(`meta/dashboard/feature-list/group/${groupCode}/user/2`)
    return this.http.get<any>(`${endpoint}`, { observe: 'response' });
  }

  groupMenus(groupCode: any): Observable<any> {
    return this.http.get<any>(`${this.menuUrl}/${groupCode}/all`, { observe: 'response' });
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/save`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_MERCHANT_GROUP,
      remarks: FeatureCodeEnum.ADD_MERCHANT_GROUP
    }
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_MERCHANT_GROUP,
      remarks: FeatureCodeEnum.EDIT_MERCHANT_GROUP
    }
    return this.tempRequestService.makeRequest(payload);
  }

  updateGroupFeatures(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const url = this.applicationConfigService.getRequestUrlFor('meta/dashboard/group/feature/relation/update');
    const payload = {
      displayData,
      remarksDetails,
      data,
      url,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ASSIGN_MERCHANT_GROUP_FEATURES,
      remarks: FeatureCodeEnum.ASSIGN_MERCHANT_GROUP_FEATURES
    }
    return this.tempRequestService.makeRequest(payload);
  }

  updateGroupMenus(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const url = this.applicationConfigService.getRequestUrlFor('merchant-bulk-disbursement/menu-permission/create/group-wise');
    const payload = {
      data,
      url,
      displayData,
      remarksDetails,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ASSIGN_MERCHANT_GROUP_MENUS,
      remarks: FeatureCodeEnum.ASSIGN_MERCHANT_GROUP_MENUS
    }
    return this.tempRequestService.makeRequest(payload);
  }
}
