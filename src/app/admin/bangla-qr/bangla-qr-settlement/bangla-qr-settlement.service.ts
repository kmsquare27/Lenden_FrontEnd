import { Injectable } from '@angular/core';
import {HttpClient, HttpParams} from "@angular/common/http";
import {CommonService} from "../../../shared/services/common.service";
import {TempRequestService} from "../../../core/services/temp-request.service";
import {ApplicationConfigService} from "../../../core/config/application-config.service";
import {Observable} from "rxjs";
import {FeatureCodeEnum} from "../../../shared/Entity/feature-code.enum";
import {ActionTypeEnum} from "../../../shared/Entity/action-type.enum";
import {BanglaQrMerchantTransactionFilter} from "../bangla-qr-merchant/bangla-qr-merchant.model";

@Injectable({
  providedIn: 'root'
})
export class BanglaQrSettlementService {
  pendingResourceUrl: any;
  protected requestUrl: any;

  constructor(protected http: HttpClient,
              protected commonService: CommonService,
              protected tempRequestService: TempRequestService,
              protected applicationConfigService: ApplicationConfigService,)
  {
    this.pendingResourceUrl = this.applicationConfigService.getEndpointFor('payment/payout/merchant/pending/settlement');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('/api/v1/credit-card-bill-payment/admin/banglaqr/reverse-payment');

  }

  queryPending(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.pendingResourceUrl}?${options}`, { observe: 'response' });
  }
 /* doSettlement(data: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor('payment/payout/checker/merchant/settlement/workflow');

    return this.http.post(url, data);
  }*/
  doSettlement(data: {
    settlementGroupId: null;
    remarks: null;
    status: number
  }, displayData: any, remarksDetails: any): Observable<any> {
   // const url = this.applicationConfigService.getEndpointFor('util/save-option');
     console.log("dosettlement",data)
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.DO_BANGLA_QR_APPROVE_REQUEST,
      remarks: FeatureCodeEnum.DO_BANGLA_QR_APPROVE_REQUEST
    }
    console.log("make request for settleemtn",payload)
    return this.tempRequestService.makeRequest(payload);
  }
  aggregatorPayoutApprove(data: any): Observable<any> {
    const url = this.applicationConfigService.getRequestUrlFor('payment/payout/make/aggregators/settlement');
    const payload = {
      data,
      url: `${url}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.PAYOUT_APPROVE_REQUEST_AGGREGATOR,
      remarks: FeatureCodeEnum.PAYOUT_APPROVE_REQUEST_AGGREGATOR
    }
    return this.tempRequestService.makeRequest(payload);
  }
 /* doReverse(data: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor('payment/payout/checker/merchant/settlement/workflow');

    return this.http.post(url, data);
  }*/
  doDeposit(data: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor('payment/payout/checker/merchant/settlement/workflow');

    return this.http.post(url, data);
  }
  getBanglaQrSettlementHistories(queryModel: any): Observable<any> {
    // Constructing the request URL
    const apiUrl = 'http://localhost:1002/api/v1/credit-card-bill-payment/banglaqr/transaction/histories';

    // Constructing query parameters
    let params = new HttpParams();
    params = params.append('pocketRole', queryModel.pocketRole);
    params = params.append('fromDate', queryModel.fromDate);
    params = params.append('toDate', queryModel.toDate);

    // Making the HTTP request
    return this.http.get(apiUrl, { params });
  }
  exportTransactionHistory(queryModel?:BanglaQrMerchantTransactionFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    // const api = this.configService.getEndpointFor(`${this.url}/export`, '/api/', 'v1/');
    return this.http.get(`http://localhost:1002/api/v1/banglaqr/transaction-history/export?${queryStr}`, {responseType:'arraybuffer'});
  }
  doReverse(data: any, displayData: any, remarksDetails: any): Observable<any> {
    // const url = this.applicationConfigService.getEndpointFor('util/save-option');
    console.log("doreverse request in service: ",data)
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.DO_BANGLA_QR_REVERSE_APPROVE_REQUEST,
      remarks: FeatureCodeEnum.DO_BANGLA_QR_REVERSE_APPROVE_REQUEST
    }
    console.log("make request for doreverse",payload)
    return this.tempRequestService.makeRequest(payload);
  }
}
