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

//   dummySummaryResponse: any = {
//     "responseCode": "S100000",
//     "responseMessage": "Operation is successful.",
//     "data": {
//         "totalUnReconciledTransactions": 53529,
//         "aggregatorTransactionSummaryDTOList": [
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_CHAPAI_WASA",
//                 "transactionFeatureName": "Chapai Nababgonj Wasa (Chapai WASA)",
//                 "totalCount": 17,
//                 "billerTotalCount": 17,
//                 "totalAmount": 3715.000000,
//                 "billAmount": 3715.000000,
//                 "billerBillAmount": 3715,
//                 "successCount": 17,
//                 "successAmount": 3715.000000,
//                 "billerSuccessCount": 17,
//                 "billerSuccessAmount": 3715,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 17
//             },
//             {
//                 "transactionFeatureCode": null,
//                 "transactionFeatureName": null,
//                 "totalCount": null,
//                 "billerTotalCount": 76,
//                 "totalAmount": null,
//                 "billAmount": null,
//                 "billerBillAmount": 95812,
//                 "successCount": null,
//                 "successAmount": null,
//                 "billerSuccessCount": 0,
//                 "billerSuccessAmount": 0,
//                 "pendingCount": null,
//                 "billerPendingCount": 76,
//                 "pendingAmount": null,
//                 "billerPendingAmount": 95812,
//                 "failedCount": null,
//                 "billerFailedCount": 0,
//                 "failedAmount": null,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": null
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_BGDCL",
//                 "transactionFeatureName": "Bakhrabad Gas Distribution Company Ltd.(BGDCL)",
//                 "totalCount": 7,
//                 "billerTotalCount": 7,
//                 "totalAmount": 21690.000000,
//                 "billAmount": 21690.000000,
//                 "billerBillAmount": 21690,
//                 "successCount": 7,
//                 "successAmount": 21690.000000,
//                 "billerSuccessCount": 7,
//                 "billerSuccessAmount": 21690,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 7
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_NLI",
//                 "transactionFeatureName": "National Life Insurance (NLI)",
//                 "totalCount": 98,
//                 "billerTotalCount": 98,
//                 "totalAmount": 4923764.000000,
//                 "billAmount": 4923764.000000,
//                 "billerBillAmount": 4923764,
//                 "successCount": 98,
//                 "successAmount": 4923764.000000,
//                 "billerSuccessCount": 98,
//                 "billerSuccessAmount": 4923764,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 98
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_SONALI_GATEWAY",
//                 "transactionFeatureName": "SONALI E SEBA",
//                 "totalCount": 77,
//                 "billerTotalCount": 83,
//                 "totalAmount": 181147.860000,
//                 "billAmount": 181147.860000,
//                 "billerBillAmount": 196267.50000000012,
//                 "successCount": 77,
//                 "successAmount": 181147.860000,
//                 "billerSuccessCount": 77,
//                 "billerSuccessAmount": 181147.8600000001,
//                 "pendingCount": 0,
//                 "billerPendingCount": 6,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 15119.640000000001,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 77
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_NCC",
//                 "transactionFeatureName": "Narayangonj City Corporation (NCC)",
//                 "totalCount": 119,
//                 "billerTotalCount": 119,
//                 "totalAmount": 639915.000000,
//                 "billAmount": 638130.000000,
//                 "billerBillAmount": 638130,
//                 "successCount": 119,
//                 "successAmount": 638130.000000,
//                 "billerSuccessCount": 119,
//                 "billerSuccessAmount": 638130,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 119
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_DESCO_PRE",
//                 "transactionFeatureName": "DESCO Prepaid",
//                 "totalCount": 31145,
//                 "billerTotalCount": 31413,
//                 "totalAmount": 42543696.558000,
//                 "billAmount": 42458779.000000,
//                 "billerBillAmount": 42733894,
//                 "successCount": 31136,
//                 "successAmount": 42446039.000000,
//                 "billerSuccessCount": 31404,
//                 "billerSuccessAmount": 42721154,
//                 "pendingCount": 4,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 3460.000000,
//                 "billerPendingAmount": 0,
//                 "failedCount": 9,
//                 "billerFailedCount": 9,
//                 "failedAmount": 12740.000000,
//                 "billerFailedAmount": 12740,
//                 "totalUnReconciledCount": 31145
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_CATV",
//                 "transactionFeatureName": "CATV",
//                 "totalCount": 2,
//                 "billerTotalCount": 2,
//                 "totalAmount": 505.000000,
//                 "billAmount": 500.000000,
//                 "billerBillAmount": 500,
//                 "successCount": 2,
//                 "successAmount": 500.000000,
//                 "billerSuccessCount": 2,
//                 "billerSuccessAmount": 500,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 2
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_NPOLY_PLC",
//                 "transactionFeatureName": "NPOLY PLC",
//                 "totalCount": 1,
//                 "billerTotalCount": 1,
//                 "totalAmount": 90355.851000,
//                 "billAmount": 90180.000000,
//                 "billerBillAmount": 90180,
//                 "successCount": 1,
//                 "successAmount": 90180.000000,
//                 "billerSuccessCount": 1,
//                 "billerSuccessAmount": 90180,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 1
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_DHAKA_WASA",
//                 "transactionFeatureName": "Dhaka WASA",
//                 "totalCount": 342,
//                 "billerTotalCount": 342,
//                 "totalAmount": 595282.000000,
//                 "billAmount": 595282.000000,
//                 "billerBillAmount": 595282,
//                 "successCount": 338,
//                 "successAmount": 576390.000000,
//                 "billerSuccessCount": 338,
//                 "billerSuccessAmount": 576390,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 4,
//                 "billerFailedCount": 4,
//                 "failedAmount": 18892.000000,
//                 "billerFailedAmount": 18892,
//                 "totalUnReconciledCount": 342
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_DPDC_PRE",
//                 "transactionFeatureName": "DPDC Prepaid",
//                 "totalCount": 18493,
//                 "billerTotalCount": 18895,
//                 "totalAmount": 22747596.674000,
//                 "billAmount": 22679558.000000,
//                 "billerBillAmount": 23090333,
//                 "successCount": 18485,
//                 "successAmount": 22649158.000000,
//                 "billerSuccessCount": 18887,
//                 "billerSuccessAmount": 23059933,
//                 "pendingCount": 6,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 5170.000000,
//                 "billerPendingAmount": 0,
//                 "failedCount": 8,
//                 "billerFailedCount": 8,
//                 "failedAmount": 30400.000000,
//                 "billerFailedAmount": 30400,
//                 "totalUnReconciledCount": 18493
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_NESCO_PRE",
//                 "transactionFeatureName": "NESCO Prepaid",
//                 "totalCount": 279,
//                 "billerTotalCount": 282,
//                 "totalAmount": 164931.000000,
//                 "billAmount": 164931.000000,
//                 "billerBillAmount": 168431,
//                 "successCount": 279,
//                 "successAmount": 164931.000000,
//                 "billerSuccessCount": 282,
//                 "billerSuccessAmount": 168431,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 279
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_PRAN",
//                 "transactionFeatureName": "Pran",
//                 "totalCount": 112,
//                 "billerTotalCount": 112,
//                 "totalAmount": 6331296.000000,
//                 "billAmount": 6331296.000000,
//                 "billerBillAmount": 6331296,
//                 "successCount": 112,
//                 "successAmount": 6331296.000000,
//                 "billerSuccessCount": 112,
//                 "billerSuccessAmount": 6331296,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 112
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_BPDB_PRE",
//                 "transactionFeatureName": "BPDB Prepaid",
//                 "totalCount": 87,
//                 "billerTotalCount": 88,
//                 "totalAmount": 62580.000000,
//                 "billAmount": 62580.000000,
//                 "billerBillAmount": 63060,
//                 "successCount": 87,
//                 "successAmount": 62580.000000,
//                 "billerSuccessCount": 88,
//                 "billerSuccessAmount": 63060,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 0,
//                 "billerFailedCount": 0,
//                 "failedAmount": 0,
//                 "billerFailedAmount": 0,
//                 "totalUnReconciledCount": 87
//             },
//             {
//                 "transactionFeatureCode": "EU_BILL_PAY_BREB_PRE",
//                 "transactionFeatureName": "BREB Prepaid",
//                 "totalCount": 2750,
//                 "billerTotalCount": 2766,
//                 "totalAmount": 2068817.000000,
//                 "billAmount": 2068817.000000,
//                 "billerBillAmount": 2081782,
//                 "successCount": 2698,
//                 "successAmount": 2039492.000000,
//                 "billerSuccessCount": 2713,
//                 "billerSuccessAmount": 2050477,
//                 "pendingCount": 0,
//                 "billerPendingCount": 0,
//                 "pendingAmount": 0,
//                 "billerPendingAmount": 0,
//                 "failedCount": 52,
//                 "billerFailedCount": 53,
//                 "failedAmount": 29325.000000,
//                 "billerFailedAmount": 31305,
//                 "totalUnReconciledCount": 2750
//             }
//         ]
//     }
// };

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
    // // https://alpha-api.telecash.finance/api/v1/payment/aggregator-transaction-history/summary?fromDate=2025-08-10&toDate=2025-08-11
    // https://alpha-api.telecash.finance/api/v1/payment/portal/reconciliation-settlement/summary?fromDate=2025-08-10&toDate=2025-08-11
    const apiUrl = this.applicationConfigService.getEndpointFor(
      `payment/portal/reconciliation-settlement/summary`
    )

    return this.http.get(apiUrl, { params: {fromDate, toDate} });
    // return of(this.dummySummaryResponse);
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
}
