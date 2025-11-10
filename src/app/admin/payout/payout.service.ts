import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root',
})
export class PayoutService {
  merchantResourceUrl: any;
  aggregatorResourceUrl: any;
  rejectedResourceUrl: any;
  pendingResourceUrl: any;
  payoutResourceUrl: any;

  protected basebankUrl: string;
  protected bankBranchUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.merchantResourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/payout/merchant-payout'
    );
    this.aggregatorResourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/payout/aggregator-payout'
    );
    this.rejectedResourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/payout/rejected'
    );
    this.pendingResourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/payout/merchant/pending/settlement'
    );
    this.payoutResourceUrl =
      this.applicationConfigService.getEndpointFor('send-money/e-money');

    this.basebankUrl =
      this.applicationConfigService.getEndpointFor('meta/bank/list');
    this.bankBranchUrl =
      this.applicationConfigService.getEndpointFor('meta/branches/list');
  }
  getBankList(): Observable<any> {
    console.log('Fetching bank list data');
    return this.http.get<any>(this.basebankUrl);
  }
  getBranches(bankName: string): Observable<any> {
    const fullUrl = `${this.bankBranchUrl}/${encodeURIComponent(bankName)}`;
    return this.http.get<any>(fullUrl);
  }

  findMerchant(id: any): Observable<any> {
    return this.http.get<any>(`${this.merchantResourceUrl}/details/${id}`, {
      observe: 'response',
    });
  }

  queryMerchant(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.merchantResourceUrl}/all?${options}`, {
      observe: 'response',
    });
  }
  queryRejected(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.merchantResourceUrl}/all?${options}`, {
      observe: 'response',
    });
  }
  queryPending(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.pendingResourceUrl}?${options}`, {
      observe: 'response',
    });
  }
  findAggregator(id: any): Observable<any> {
    return this.http.get<any>(`${this.aggregatorResourceUrl}/details/${id}`, {
      observe: 'response',
    });
  }

  queryAggregator(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.aggregatorResourceUrl}/all?${options}`,
      { observe: 'response' }
    );
  }

  reportMerchant(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get(`${this.merchantResourceUrl}/export?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  reportAggregator(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get(`${this.aggregatorResourceUrl}/export?${options}`, {
      responseType: 'arraybuffer',
    });
  }

  merchantPayoutApprove(data: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor(
      'payment/payout/merchant/settlement/workflow'
    );

    return this.http.post(url, data);
  }

  pendingPayoutApprove(data: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor(
      'payment/payout/checker/merchant/settlement/workflow'
    );

    return this.http.post(url, data);
  }

  aggregatorPayoutApprove(data: any): Observable<any> {
    const url = this.applicationConfigService.getRequestUrlFor(
      'payment/payout/make/aggregators/settlement'
    );
    const payload = {
      data,
      url: `${url}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.PAYOUT_APPROVE_REQUEST_AGGREGATOR,
      remarks: FeatureCodeEnum.PAYOUT_APPROVE_REQUEST_AGGREGATOR,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  queryGlAccountList(query?: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor(
      'payment/gl/account/all'
    );
    return this.http.get<any[]>(`${url}`, { observe: 'response' });
  }

  getReportTransactionDetails(
    settlementDetailsTrackingCode: any
  ): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor(
      'payment/payout/merchant/settlement/transaction/details'
    );
    return this.http.get<any[]>(`${url}/${settlementDetailsTrackingCode}`, {
      observe: 'response',
    });
  }

  createPayoutRequest(data: any): Observable<any> {
    return this.http.post(
      `${this.payoutResourceUrl}/request/payout-create`,
      data
    );
  }

  updateRequest(payload: any): Observable<any> {
    return this.http.put(
      `${this.payoutResourceUrl}/request/update/data`,
      payload
    );
  }

  queryAll(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.payoutResourceUrl}/request/list/all?${options}`,
      { observe: 'response' }
    );
  }

  find(id: any): Observable<any> {
    console.log('URL' + id);
    return this.http.get<any>(
      `${this.payoutResourceUrl}/request/get/by/${id}`,
      {
        observe: 'response',
      }
    );
  }

  queryFirstLevelPayout(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.payoutResourceUrl}/request/list/final/payout-first-level?${options}`
    );
  }


  updatePayoutFirstLevelStatus(payload: any): Observable<any> {
    return this.http.put<any[]>(
      `${this.payoutResourceUrl}/request/payout/update/first-level/status`,
      payload);
  }

}
