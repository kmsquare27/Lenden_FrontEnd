import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import {CommonService} from "../../../shared/services/common.service";
import {ApplicationConfigService} from "../../../core/config/application-config.service";
import {TempRequestService} from "../../../core/services/temp-request.service";
import {Observable} from "rxjs";
import {ActionTypeEnum} from "../../../shared/Entity/action-type.enum";
import {FeatureCodeEnum} from "../../../shared/Entity/feature-code.enum";
import {IBanglaQrCodeList} from "./merchant-bangla-qr-code.model";

@Injectable({
  providedIn: 'root'
})
export class MerchantBanglaQrCodeService {
  resourceUrl: any;
  requestUrl: any

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('charge-and-fee/group');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('charge-and-fee/group');
  }

  find(groupCode: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${groupCode}`, { observe: 'response' });
  }

  query(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`, { observe: 'response' });
  }

  groupFeatures(groupCode: any): Observable<any> {
    const endpoint = this.applicationConfigService.getEndpointFor(`meta/dashboard/feature-list/group/${groupCode}/user/1`)
    return this.http.get<any>(`${endpoint}`, { observe: 'response' });
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/save`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_GROUP,
      remarks: FeatureCodeEnum.ADD_GROUP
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
      featureCode: FeatureCodeEnum.EDIT_GROUP,
      remarks: FeatureCodeEnum.EDIT_GROUP
    }
    return this.tempRequestService.makeRequest(payload);
  }

  updateGroupFeatures(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const url = this.applicationConfigService.getRequestUrlFor('meta/dashboard/group/feature/relation/update');
    const payload = {
      data,
      displayData,
      remarksDetails,
      url,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ASSIGN_CUSTOMER_GROUP_FEATURES,
      remarks: FeatureCodeEnum.ASSIGN_CUSTOMER_GROUP_FEATURES
    }
    return this.tempRequestService.makeRequest(payload);
  }
  getBanglaQRList(query: IBanglaQrCodeList) {
    const queryStr = this.commonService.toQueryString(query);
    //const api = this.configService.getEndpointFor(`${this.url}/all`, '/api/', 'v1/');
    return this.http.get(`http://localhost:8089/api/v1/merchant/bangla-qr/qr-code/list?${queryStr}`);
  }
/*  downloadBanglaQrPdf(userIdentity: string) {
    const url = `http://localhost:8089/api/v1/merchant/bangla-qr/qr-code/generate-pdf/${userIdentity}`;
    return this.http.get(url, {
      responseType: 'blob',
      observe: 'response'
    });
  }*/
  /*
  export(userType: any, queryParams?: any) {
    const resourceUrl = this.applicationConfigService.getEndpointFor(`${userType}/report/wallet-balance/export-pdf`);
    const options: any = this.commonService.toQueryString(queryParams);
    return this.http.get(`${resourceUrl}?${options}`, { responseType: 'arraybuffer' });
  }*/
  downloadBanglaQrPdf(userIdentity: string) {
    //const resourceUrl = this.applicationConfigService.getEndpointFor(`${userType}/report/wallet-balance/export-pdf`);
   // const options: any = this.commonService.toQueryString(queryParams);
    return this.http.get(`http://localhost:8089/api/v1/merchant/bangla-qr/qr-code/generate-pdf/${userIdentity}`, { responseType: 'arraybuffer' });
  }
}
