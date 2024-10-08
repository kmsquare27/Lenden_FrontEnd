import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import {Observable, throwError} from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import {catchError} from "rxjs/operators";

@Injectable({
  providedIn: 'root'
})
export class TopupHeadtitleService {

  resourceUrl: any;
  requestUrl: any;
  resourceUrlForAllHeadTitle: any;
  requestUrlForAllHeadTitle: any;
  checkHeadTitleUrl: any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('payment/top-up/offer/admin/head-title');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('payment/top-up/offer/admin/head-title');
    this.resourceUrlForAllHeadTitle = this.applicationConfigService.getEndpointFor('payment/top-up/offer/admin/head-title/all');
    this.requestUrlForAllHeadTitle = this.applicationConfigService.getRequestUrlFor('payment/top-up/offer/admin/head-title/all');
    this.checkHeadTitleUrl = this.applicationConfigService.getEndpointFor('payment/top-up/offer/admin/head-title/check')
  }

  findHeadTitle(id: any, operator?: any): Observable<any> {
    const options = {operator, id};
    return this.http.get<any>(`${this.resourceUrl}/${operator}/${id}`, {observe: 'response'});
  }

  findAllHeadTitle(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrlForAllHeadTitle}?${options}`, {observe: 'response'});
  }

  queryHeadTitle(query?: any, operator?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/${operator}?${options}`, {observe: 'response'});
  }

  createHeadTitle(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TOPUP_HEADTITLE,
      remarks: FeatureCodeEnum.ADD_TOPUP_HEADTITLE
    }
    return this.tempRequestService.makeRequest(payload);
  }

  updateHeadTitle(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TOPUP_HEADTITLE,
      remarks: FeatureCodeEnum.EDIT_TOPUP_HEADTITLE
    }
    return this.tempRequestService.makeRequest(payload);
  }

  /*checkHeadTitle(data: any): Observable<any> {
    console.log("check headttitle request:",data);
    return this.http.post(`http://localhost:5096/api/v1/payment/top-up/offer/admin/head-title/check`, data,{observe: 'response'});
  }*/
  checkHeadTitle(data: any): Observable<any> {
    console.log("check headttitle request:",data);
    return this.http.post(`${this.checkHeadTitleUrl}`, data,{observe: 'response'})
      .pipe(
        catchError(error => {
          // Handle the error, log it, or return a custom error message
          console.error('Error checking head title:', error);
          // Return an observable with the error to propagate it to the subscriber
          return throwError(error);
        })
      );
  }

}
