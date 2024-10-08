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
export class TopupOfferService {

  resourceUrl: any;
  requestUrl: any;
  headTitleResourceUrl: any;
  headTitleRequestUrl: any;
  checkTopUpOfferUrl: any;


  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('payment/top-up/offer/admin');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('payment/top-up/offer/admin');
    this.headTitleResourceUrl = this.applicationConfigService.getEndpointFor('payment/top-up/offer/admin/head-title/operator');
    this.headTitleRequestUrl = this.applicationConfigService.getRequestUrlFor('payment/top-up/offer/admin/head-title/operator');
    this.checkTopUpOfferUrl = this.applicationConfigService.getEndpointFor('payment/top-up/offer/admin/check')
  }

  findOffer(id: any, operator?: any): Observable<any> {
    const options = { operator, id };
    return this.http.get<any>(`${this.resourceUrl}/${operator}/${id}`, { observe: 'response' });
  }

  queryOffer(query?: any, operator?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/${operator}?${options}`, { observe: 'response' });
  }

  createOffer(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TOPUP_OFFER,
      remarks: FeatureCodeEnum.ADD_TOPUP_OFFER
    }
    return this.tempRequestService.makeRequest(payload);
  }

  updateOffer(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TOPUP_OFFER,
      remarks: FeatureCodeEnum.EDIT_TOPUP_OFFER
    }
    return this.tempRequestService.makeRequest(payload);
  }
  findHeadTitleByOperator(operator?: any): Observable<any> {
    return this.http.get<any[]>(`${this.headTitleResourceUrl}/${operator}?`, { observe: 'response' });
  }
  checkOffer(data: any): Observable<any> {
    console.log("check offer request:",data);
    return this.http.post(`${this.checkTopUpOfferUrl}`, data,{observe: 'response'})
      .pipe(
        catchError(error => {
          console.error('Error checking offer response:', error);
          return throwError(error);
        })
      );
  }

}
