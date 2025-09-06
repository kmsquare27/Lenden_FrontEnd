import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { IAggregatorReportFilter } from './reconciliation.model';

@Injectable({
  providedIn: 'root',
})
export class ReconciliationService {
  merchantResourceUrl: any;
  merchantRequestUrl: any;
  aggregatorResourceUrl: any;
  aggregatorRequestUrl: any;
  tcsResourceUrl: string;
  tcsRequestUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.merchantResourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/reconciliation/merchant-reconciliation'
    );
    this.merchantRequestUrl = this.applicationConfigService.getRequestUrlFor(
      'payment/reconciliation/merchant-reconciliation'
    );
    this.aggregatorResourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/reconciliation/aggregator-reconciliation'
    );
    this.aggregatorRequestUrl = this.applicationConfigService.getRequestUrlFor(
      'payment/reconciliation/aggregator-reconciliation'
    );

    this.tcsResourceUrl = this.applicationConfigService.getEndpointFor(
      'admin/tsc-reconciliation'
    );
    this.tcsRequestUrl = this.applicationConfigService.getRequestUrlFor(
      'admin/tsc-reconciliation'
    );
  }

  findMerchant(id: any): Observable<any> {
    return this.http.get<any>(
      `${this.merchantResourceUrl}/payment/details/${id}`,
      { observe: 'response' }
    );
  }

  queryMerchant(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.merchantResourceUrl}/payment/all?${options}`,
      { observe: 'response' }
    );
  }
  findAggregator(id: any): Observable<any> {
    return this.http.get<any>(
      `${this.aggregatorResourceUrl}/payment/details/${id}`,
      { observe: 'response' }
    );
  }

  queryAggregator(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.aggregatorResourceUrl}/payment/all?${options}`,
      { observe: 'response' }
    );
  }
  queryTcs(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.tcsResourceUrl}?${options}`, {
      observe: 'response',
    });
  }

  approveRequestMerchant(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.merchantRequestUrl}/request`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.RECONCILIATION_APPROVE_REQUEST_MERCHANT,
      remarks: FeatureCodeEnum.RECONCILIATION_APPROVE_REQUEST_MERCHANT,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  approveRequestAggregator(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.aggregatorRequestUrl}/request`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.RECONCILIATION_APPROVE_REQUEST_AGGREGATOR,
      remarks: FeatureCodeEnum.RECONCILIATION_APPROVE_REQUEST_AGGREGATOR,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  approveRequestTcs(data: any): Observable<any> {
    const payload = {
      data,
      url: `${this.tcsRequestUrl}/reconcile`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.RECONCILIATION_APPROVE_REQUEST_TCS,
      remarks: FeatureCodeEnum.RECONCILIATION_APPROVE_REQUEST_TCS,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  reportMerchant(merchantIdentity: any) {
    const options: any =
      this.commonService.toQueryString({ merchantIdentity }) ?? '';
    return this.http.get(`${this.merchantResourceUrl}/report?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  reportAggregator(aggregatorCode: any) {
    const options: any =
      this.commonService.toQueryString({ aggregatorCode }) ?? '';
    return this.http.get(`${this.aggregatorResourceUrl}/report?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  reportTcs(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get(`${this.tcsResourceUrl}/report?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  getAggregatorTransactionReport(
    query: IAggregatorReportFilter
  ): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/aggregator-transaction-history/search'
    );
    return this.http.get(`${resourceUrl}?${options}`);
  }

    getAggregatorTransactionMismatch(
    query: IAggregatorReportFilter
  ): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/portal/reconciliation-settlement/mismatch-transaction'
    );
    return this.http.get(`${resourceUrl}?${options}`);
  }


  downloadAggregatorTransactionReport(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/aggregator-transaction-history/download-xlsx'
    );
    return this.http.get(`${resourceUrl}?${options}`, {
      responseType: 'arraybuffer',
    });
  }

  getFeatureCodeDropDown() {
    return this.http.get(
      this.applicationConfigService.getEndpointFor(
        `charge-and-fee/transaction-config/transaction-feature-list`
      )
    );
  }

  getLastSettledTransactionDate(transactionFeatureCode: string) {
    return this.http.get(
      this.applicationConfigService.getEndpointFor(
        `payment/settlement/last-settled-transaction-date?transactionFeatureCode=${transactionFeatureCode}`
      )
    );
  }

  getAllGlAccounts() {
    return this.http.get(
      this.applicationConfigService.getEndpointFor(
        `admin/cbs-report/get-gl-accounts`
      )
    );
  }
  getTransactionCountWithAmount(
    transactionFeatureCode?: string,
    toDate?: string
  ) {
    const options: any =
      this.commonService.toQueryString({ transactionFeatureCode, toDate }) ??
      '';
    return this.http.get(
      this.applicationConfigService.getEndpointFor(
        `payment/settlement/get-transaction-count-with-amount?${options}`
      )
    );
  }

  getTransactionSummary(
    fromDate: string,
    toDate: string
  ) {
    const apiUrl = this.applicationConfigService.getEndpointFor(
      `payment/portal/reconciliation-settlement/summary`
    )

    return this.http.get(apiUrl, { params: {fromDate, toDate} });
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/payment/settlement`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.SETTLEMENT_PROCESS,
      remarks: FeatureCodeEnum.SETTLEMENT_PROCESS,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  updateTransactionStatus(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/payment/aggregator-transaction-history/resolve`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.AGGREGATOR_TRANSACTION_HISTORY_RESOLVE,
      remarks: FeatureCodeEnum.AGGREGATOR_TRANSACTION_HISTORY_RESOLVE,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  downloadSummaryData(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/portal/reconciliation-settlement/download-summary-in-xlsx'
    );
    return this.http.get(`${resourceUrl}?${options}`, {

      responseType: 'arraybuffer',
    });
  }

  triggerSummaryData(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/portal/reconciliation-settlement/trigger-reconciliation'
    );
    return this.http.get(`${resourceUrl}?${options}`);
  }

  downloadMismatchData(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/portal/reconciliation-settlement/download-mismatch-transaction-in-xlsx'
    );
    return this.http.get(`${resourceUrl}?${options}`, {
      responseType: 'arraybuffer',
    });
  }

  resolveReconciliation(data: {id:number; resolutionNotes: string; resolvedBy: string}): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'payment/portal/reconciliation-settlement/resolved-mismatch-transaction'
    );

    return this.http.post<any>(resourceUrl, data);
  }
}
