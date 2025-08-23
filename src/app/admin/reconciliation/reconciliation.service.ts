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

  dummySummaryResponse: any = {
    "responseCode": "S100000",
    "responseMessage": "Operation is successful.",
    "data": {
        "totalUnReconciledTransactions": 53529,
        "aggregatorTransactionSummaryDTOList": [
            {
                "transactionFeatureCode": "EU_BILL_PAY_BGDCL",
                "transactionFeatureName": "Bakhrabad Gas Distribution Company Ltd.(BGDCL)",
                "totalCount": 7,
                "totalAmount": 21690.000000,
                "billAmount": 21690.000000,
                "successCount": 7,
                "successAmount": 21690.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 7
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_BPDB_PRE",
                "transactionFeatureName": "BPDB Prepaid",
                "totalCount": 87,
                "totalAmount": 62580.000000,
                "billAmount": 62580.000000,
                "successCount": 87,
                "successAmount": 62580.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 87
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_BREB_PRE",
                "transactionFeatureName": "BREB Prepaid",
                "totalCount": 2750,
                "totalAmount": 2068817.000000,
                "billAmount": 2068817.000000,
                "successCount": 2698,
                "successAmount": 2039492.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 52,
                "failedAmount": 29325.000000,
                "totalUnReconciledCount": 2750
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_CATV",
                "transactionFeatureName": "CATV",
                "totalCount": 2,
                "totalAmount": 505.000000,
                "billAmount": 500.000000,
                "successCount": 2,
                "successAmount": 500.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 2
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_CHAPAI_WASA",
                "transactionFeatureName": "Chapai Nababgonj Wasa (Chapai WASA)",
                "totalCount": 17,
                "totalAmount": 3715.000000,
                "billAmount": 3715.000000,
                "successCount": 17,
                "successAmount": 3715.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 17
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_DESCO_PRE",
                "transactionFeatureName": "DESCO Prepaid",
                "totalCount": 31145,
                "totalAmount": 42543696.558000,
                "billAmount": 42458779.000000,
                "successCount": 31136,
                "successAmount": 42446039.000000,
                "pendingCount": 4,
                "pendingAmount": 3460.000000,
                "failedCount": 9,
                "failedAmount": 12740.000000,
                "totalUnReconciledCount": 31145
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_DHAKA_WASA",
                "transactionFeatureName": "Dhaka WASA",
                "totalCount": 342,
                "totalAmount": 595282.000000,
                "billAmount": 595282.000000,
                "successCount": 338,
                "successAmount": 576390.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 4,
                "failedAmount": 18892.000000,
                "totalUnReconciledCount": 342
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_DPDC_PRE",
                "transactionFeatureName": "DPDC Prepaid",
                "totalCount": 18493,
                "totalAmount": 22747596.674000,
                "billAmount": 22679558.000000,
                "successCount": 18485,
                "successAmount": 22649158.000000,
                "pendingCount": 6,
                "pendingAmount": 5170.000000,
                "failedCount": 8,
                "failedAmount": 30400.000000,
                "totalUnReconciledCount": 18493
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_NCC",
                "transactionFeatureName": "Narayangonj City Corporation (NCC)",
                "totalCount": 119,
                "totalAmount": 639915.000000,
                "billAmount": 638130.000000,
                "successCount": 119,
                "successAmount": 638130.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 119
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_NESCO_PRE",
                "transactionFeatureName": "NESCO Prepaid",
                "totalCount": 279,
                "totalAmount": 164931.000000,
                "billAmount": 164931.000000,
                "successCount": 279,
                "successAmount": 164931.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 279
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_NLI",
                "transactionFeatureName": "National Life Insurance (NLI)",
                "totalCount": 98,
                "totalAmount": 4923764.000000,
                "billAmount": 4923764.000000,
                "successCount": 98,
                "successAmount": 4923764.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 98
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_NPOLY_PLC",
                "transactionFeatureName": "NPOLY PLC",
                "totalCount": 1,
                "totalAmount": 90355.851000,
                "billAmount": 90180.000000,
                "successCount": 1,
                "successAmount": 90180.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 1
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_PRAN",
                "transactionFeatureName": "Pran",
                "totalCount": 112,
                "totalAmount": 6331296.000000,
                "billAmount": 6331296.000000,
                "successCount": 112,
                "successAmount": 6331296.000000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 112
            },
            {
                "transactionFeatureCode": "EU_BILL_PAY_SONALI_GATEWAY",
                "transactionFeatureName": "SONALI E SEBA",
                "totalCount": 77,
                "totalAmount": 181147.860000,
                "billAmount": 181147.860000,
                "successCount": 77,
                "successAmount": 181147.860000,
                "pendingCount": 0,
                "pendingAmount": 0,
                "failedCount": 0,
                "failedAmount": 0,
                "totalUnReconciledCount": 77
            }
        ],
        "euphoriaTransactionDataList": [
            {
                "BillerName": "DPDC PREPAID",
                "totalAmount": 23090333,
                "totalCount": 18895,
                "successCount": 18887,
                "successAmount": 23059933,
                "billerFeatureCode": "EU_BILL_PAY_DPDC_PRE",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 8,
                "refundAmount": 30400
            },
            {
                "BillerName": "DESCO PREPAID",
                "totalAmount": 42733894,
                "totalCount": 31413,
                "successCount": 31404,
                "successAmount": 42721154,
                "billerFeatureCode": "EU_BILL_PAY_DESCO_PRE",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 9,
                "refundAmount": 12740
            },
            {
                "BillerName": "BREB PREPAID",
                "totalAmount": 2081782,
                "totalCount": 2766,
                "successCount": 2713,
                "successAmount": 2050477,
                "billerFeatureCode": "EU_BILL_PAY_BREB_PRE",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 53,
                "refundAmount": 31305
            },
            {
                "BillerName": "BPDB",
                "totalAmount": 63060,
                "totalCount": 88,
                "successCount": 88,
                "successAmount": 63060,
                "billerFeatureCode": "EU_BILL_PAY_BPDB_PRE",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": null,
                "totalAmount": 95812,
                "totalCount": 76,
                "successCount": 0,
                "successAmount": 0,
                "billerFeatureCode": null,
                "pendingCount": 76,
                "pendingAmount": 95812,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": "NESCO PREPAID",
                "totalAmount": 168431,
                "totalCount": 282,
                "successCount": 282,
                "successAmount": 168431,
                "billerFeatureCode": "EU_BILL_PAY_NESCO_PRE",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": "Dhaka Wasa",
                "totalAmount": 595282,
                "totalCount": 342,
                "successCount": 338,
                "successAmount": 576390,
                "billerFeatureCode": "EU_BILL_PAY_DHAKA_WASA",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 4,
                "refundAmount": 18892
            },
            {
                "BillerName": "chapai wasa",
                "totalAmount": 3715,
                "totalCount": 17,
                "successCount": 17,
                "successAmount": 3715,
                "billerFeatureCode": "EU_BILL_PAY_CHAPAI_WASA",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": "Sonali Seba",
                "totalAmount": 196267.50000000012,
                "totalCount": 83,
                "successCount": 77,
                "successAmount": 181147.8600000001,
                "billerFeatureCode": "EU_BILL_PAY_SONALI_GATEWAY",
                "pendingCount": 6,
                "pendingAmount": 15119.640000000001,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": "NCC",
                "totalAmount": 638130,
                "totalCount": 119,
                "successCount": 119,
                "successAmount": 638130,
                "billerFeatureCode": "EU_BILL_PAY_NCC",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": "BGDCL",
                "totalAmount": 21690,
                "totalCount": 7,
                "successCount": 7,
                "successAmount": 21690,
                "billerFeatureCode": "EU_BILL_PAY_BGDCL",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": "PRAN",
                "totalAmount": 6331296,
                "totalCount": 112,
                "successCount": 112,
                "successAmount": 6331296,
                "billerFeatureCode": "EU_BILL_PAY_PRAN",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": "NLI",
                "totalAmount": 4923764,
                "totalCount": 98,
                "successCount": 98,
                "successAmount": 4923764,
                "billerFeatureCode": "EU_BILL_PAY_NLI",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": "CATV",
                "totalAmount": 500,
                "totalCount": 2,
                "successCount": 2,
                "successAmount": 500,
                "billerFeatureCode": "EU_BILL_PAY_CATV",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 0,
                "refundAmount": 0
            },
            {
                "BillerName": "NPOLY",
                "totalAmount": 90180,
                "totalCount": 1,
                "successCount": 1,
                "successAmount": 90180,
                "billerFeatureCode": "EU_BILL_PAY_NPOLY_PLC",
                "pendingCount": 0,
                "pendingAmount": 0,
                "refundCount": 0,
                "refundAmount": 0
            }
        ]
    }
};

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
    fromDate: string = '2025-08-10',
    toDate: string = '2025-08-11'
  ) {
    // https://alpha-api.telecash.finance/api/v1/payment/aggregator-transaction-history/summary?fromDate=2025-08-10&toDate=2025-08-11
    // const apiUrl = this.applicationConfigService.getEndpointFor(
    //   `payment/aggregator-transaction-history/summary`
    // )

    // return this.http.get(apiUrl, { params: {fromDate, toDate} });
    return of(this.dummySummaryResponse);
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
