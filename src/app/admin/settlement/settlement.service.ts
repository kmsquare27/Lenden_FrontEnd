import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IDisputeTransactionFilter,
  ISettlementAggregatorFilter,
} from './settlement.model';

@Injectable({
  providedIn: 'root',
})
export class SettlementService {
  merchantReconciliationResourceUrl: string;
  // merchantReconciliationRequestUrl: string;
  aggregatorReconciliationResourceUrl: string;
  // aggregatorReconciliationRequestUrl: string;
  // merchantSettlementResourceUrl: string;
  merchantSettlementRequestUrl: string;
  // aggregatorSettlementResourceUrl: string;
  aggregatorSettlementRequestUrl: string;
  refundableListUrl: string;
  refundableProcessUrl: string;
  settlementUrl: string;
  settlementReverseUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
    protected configService: ApplicationConfigService
  ) {
    this.merchantReconciliationResourceUrl =
      this.applicationConfigService.getEndpointFor(
        'payment/settlement/merchant-reconciliation'
      );
    // this.merchantReconciliationRequestUrl = this.applicationConfigService.getRequestUrlFor('payment/settlement/merchant-reconciliation');
    this.aggregatorReconciliationResourceUrl =
      this.applicationConfigService.getEndpointFor(
        'payment/settlement/aggregator-reconciliation'
      );
    // this.aggregatorReconciliationRequestUrl = this.applicationConfigService.getRequestUrlFor('payment/settlement/aggregator-reconciliation');
    // this.merchantSettlementResourceUrl = this.applicationConfigService.getEndpointFor('payment/settlement/merchant-settlement');
    this.merchantSettlementRequestUrl =
      this.applicationConfigService.getRequestUrlFor(
        'payment/settlement/merchant-settlement'
      );
    // this.aggregatorSettlementResourceUrl = this.applicationConfigService.getEndpointFor('payment/settlement/aggregator-settlement');
    this.aggregatorSettlementRequestUrl =
      this.applicationConfigService.getRequestUrlFor(
        'payment/settlement/aggregator-settlement'
      );
    this.refundableListUrl = this.applicationConfigService.getEndpointFor(
      'user/transaction/refundable'
    );
    this.refundableProcessUrl = this.applicationConfigService.getEndpointFor(
      'user/incomplete-transaction/process'
    );
    this.settlementUrl = this.applicationConfigService.getEndpointFor(
      'user/dispute/transaction/history'
    );

    this.settlementReverseUrl = this.applicationConfigService.getEndpointFor(
      'user/successful-transaction/process'
    );
  }

  merchantSettlementPending(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.merchantReconciliationResourceUrl}/approved/all?${options}`,
      { observe: 'response' }
    );
  }

  aggregatorSettlementPending(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.aggregatorReconciliationResourceUrl}/approved/all?${options}`,
      { observe: 'response' }
    );
  }

  merchantSettlementApprove(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.merchantSettlementRequestUrl}/request`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.SETTLEMENT_APPROVE_REQUEST_MERCHANT,
      remarks: FeatureCodeEnum.SETTLEMENT_APPROVE_REQUEST_MERCHANT,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  aggregatorSettlementApprove(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.aggregatorSettlementRequestUrl}/request`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.SETTLEMENT_APPROVE_REQUEST_AGGREGATOR,
      remarks: FeatureCodeEnum.SETTLEMENT_APPROVE_REQUEST_AGGREGATOR,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  exportMerchantSettlementPendingRequests(
    queryModel?: ISettlementAggregatorFilter
  ) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const api = this.configService.getEndpointFor(
      `payment/reconciliation/merchant-reconciliation/report`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${queryStr}`, { responseType: 'arraybuffer' });
  }

  getRefundableTransactions(
    transactionRefNo: string,
    pageNumber: number,
    pageSize: number
  ): Observable<any> {
    let params = new HttpParams()
      .set('transactionRefNo', transactionRefNo || '')
      .set('pageNumber', pageNumber.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<any>(this.refundableListUrl, { params });
  }
  refundProcess(transactionRefNo: string): Observable<any> {
    const payload = { transactionRefNo };

    return this.http.post<any>(this.refundableProcessUrl, payload);
  }
  getTransactionByReference(refNo: string): Observable<any> {
    return this.http.get(`${this.settlementUrl}/${refNo}`);
  }
  // processTransaction(transactionRef: string): Observable<any> {
  //   const payload = { transactionRefNo: transactionRef };
  //   return this.http.post(`${this.settlementReverseUrl}`, payload);
  // }
  processTransaction({
    data,
    displayData,
    remarksDetails
  }: {
    data: any;
    displayData: any;
    remarksDetails: any;
  }): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/successful-transaction/process`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.REVERSE_TRANSACTION,
      remarks: FeatureCodeEnum.REVERSE_TRANSACTION,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getDisputeTransaction(query?: IDisputeTransactionFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.configService.getEndpointFor(
        'user/portal/disputed-transaction/search'
      )}?${options}`,
      {
        observe: 'response',
      }
    );
  }
  downloadDisputeTransaction(query?: IDisputeTransactionFilter) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get(
      `${this.configService.getEndpointFor(
        'user/portal/disputed-transaction/download-xlsx'
      )}?${options}`,
      {
        responseType: 'arraybuffer',
      }
    );
  }

  disputeResolve(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/portal/disputed-transaction/resolve`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.DISPUTE_RESOLVE,
      remarks: FeatureCodeEnum.DISPUTE_RESOLVE,
    };
    return this.tempRequestService.makeRequest(payload);
  }
}
