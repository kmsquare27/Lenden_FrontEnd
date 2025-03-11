import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';

export interface Transaction {
  transactionDate: string;
  transactionRefNo: string;
  walletAccount: string;
  mobileRechargeNumber: string;
  amount: number;
  charge: number;
  grandTotal: number;
  transactionStatus: string;
  settlementStatus: string;
  transactionRefundStatus: string;
  sslApiResponse: string;
}

export interface PaginatedResponse {
  currentPage: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  data: Transaction[];
}

export interface ApiResponse {
  responseCode: string;
  responseMessage: string;
  data: PaginatedResponse;
}

@Injectable({
  providedIn: 'root',
})
export class MobileRechargeReportService {
  protected listUrl: string;
  protected excelDownload: string;
  constructor(
    private http: HttpClient,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.listUrl = this.applicationConfigService.getEndpointFor(
      'payment/mobile-recharge/list/all'
    );
    this.excelDownload = this.applicationConfigService.getEndpointFor(
      'payment/mobile-recharge/list/export'
    );
  }

  getTransactions(
    pageNumber: number = 0,
    pageSize: number = 10,

    transactionStatus?: number,
    settlementStatus?: number,
    transactionRefundStatus?: number,
    transactionRefNo?: string,
    fromDate?: string,
    toDate?: string
  ): Observable<ApiResponse> {
    let params = new HttpParams()
      .set('pageNumber', pageNumber.toString())
      .set('pageSize', pageSize.toString());

    if (transactionStatus !== undefined)
      params = params.set('transactionStatus', transactionStatus.toString());
    if (settlementStatus !== undefined)
      params = params.set('settlementStatus', settlementStatus.toString());
    if (transactionRefundStatus !== undefined)
      params = params.set(
        'transactionRefundStatus',
        transactionRefundStatus.toString()
      );
    if (transactionRefNo)
      params = params.set('transactionRefNo', transactionRefNo);
    if (fromDate) params = params.set('fromDate', fromDate);
    if (toDate) params = params.set('toDate', toDate);

    return this.http.get<ApiResponse>(this.listUrl, { params });
  }
  exportTransactions(params: any): Observable<Blob> {
    return this.http.get(this.excelDownload, {
      params,
      responseType: 'blob',
    });
  }
}
