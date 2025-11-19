import { HttpClient, HttpParams, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IEodReportFilter } from './cbs-report-response.model';

@Injectable({
  providedIn: 'root',
})
export class CbsReportService {
  private resourceUrl =
    this.applicationConfigService.getEndpointFor('admin/cbs-report');

  constructor(
    private http: HttpClient,
    private commonService: CommonService,
    private applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {}

  getBalanceSheet(data: any): Observable<any> {
    const params = new HttpParams().set('endDate', data.endDate);

    const api = `${this.resourceUrl}/balance-sheet`;

    return this.http.get(api, { params });
  }

  getFineractBalanceSheet(data: any): Observable<any> {
    const params = new HttpParams().set('toDate', data.toDate);

    const api = this.applicationConfigService.getEndpointFor(
      'report/fineract/balance-sheet'
    );

    return this.http.get(api, { params });
  }

  exportBalanceSheet(data: any) {
    const params = new HttpParams().set('endDate', data.endDate);

    return this.http.get(`${this.resourceUrl}/balance-sheet/export?${params}`, {
      responseType: 'arraybuffer',
    });
  }

  exportGeneralLedger(data: any) {
    const params = new HttpParams()
      .set('endDate', data.endDate)
      .set('glAccountId', data.glAccountId)
      .set('startDate', data.startDate);
    return this.http.get(
      `${this.resourceUrl}/general-ledger/export?${params}`,
      { responseType: 'arraybuffer' }
    );
  }

  exportIncomeStatement(data: any) {
    const params = new HttpParams()
      .set('endDate', data.endDate)
      .set('startDate', data.startDate);
    return this.http.get(
      `${this.resourceUrl}/income-statement/export?${params}`,
      { responseType: 'arraybuffer' }
    );
  }

  exportTrailBalance(data: any) {
    const params = new HttpParams()
      .set('endDate', data.endDate)
      .set('startDate', data.startDate);
    return this.http.get(`${this.resourceUrl}/trail-balance/export?${params}`, {
      responseType: 'arraybuffer',
    });
  }

  getGeneralLedger(data: any): Observable<any> {
    const params = new HttpParams()
      .set('endDate', data.endDate)
      .set('glAccountId', data.glAccountId)
      .set('startDate', data.startDate);

    const api = `${this.resourceUrl}/general-ledger`;

    return this.http.get(api, { params });
  }

  getGeneralLedgerReport(data: any): Observable<any> {
    const params = new HttpParams()
      .set('toDate', data.toDate)
      .set('glAccountId', data.glAccountId)
      .set('fromDate', data.fromDate);

    const api = this.applicationConfigService.getEndpointFor(
      'report/fineract/general-ledger'
    );

    return this.http.get(api, { params });
  }

  getIncomeStatement(data: any): Observable<any> {
    const params = new HttpParams()
      .set('endDate', data.endDate)
      .set('startDate', data.startDate);

    const api = `${this.resourceUrl}/income-statement`;

    return this.http.get(api, { params });
  }

  getTrailBalance(data: any): Observable<any> {
    const params = new HttpParams()
      .set('endDate', data.endDate)
      .set('startDate', data.startDate);

    const api = `${this.resourceUrl}/trail-balance`;

    return this.http.get(api, { params });
  }

  getTrailNewBalance(data: any): Observable<any> {
    const params = new HttpParams()
      .set('toDate', data.toDate)
      .set('fromDate', data.fromDate);

    const api = this.applicationConfigService.getEndpointFor(
      'report/fineract/trial-balance'
    );

    return this.http.get(api, { params });
  }

  getAllGlAccounts() {
    const api = `${this.resourceUrl}/get-gl-accounts`;

    return this.http.get(api);
  }

  getSatementReport(data: any, stDate: any, enDate: any): Observable<any> {
    let params = '';
    if (stDate) {
      params += `fromDate=${stDate}`;
    }
    if (enDate) {
      params += params != '' ? '&' : '';
      params += `toDate=${enDate}`;
    }

    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      `user/portal/transaction-history/statement/${data.userIdentity}/export`
    );
    const api = `${this.resourceUrl}?${params}`;

    return this.http.get(api, { responseType: 'arraybuffer' });
  }

  getEmoneyReportDetails(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('merchant');
    return this.http.get<any[]>(
      `${resourceUrl}/e-money/request/all?${options}`,
      { observe: 'response' }
    );
  }

  reportMerchant(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('merchant');
    return this.http.get(`${resourceUrl}/e-money/request/export?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  getRitReport(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report');
    return this.http.get(`${resourceUrl}/rit/view?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  getRitReportWithCustomQuery(queryString: string) {
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report');
    return this.http.get(`${resourceUrl}/rit/view?${queryString}`, {
      responseType: 'arraybuffer',
    });
  }
  getTcsReport(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    console.log('Query string options:', options);
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report');
    return this.http.get(`${resourceUrl}/tcs/daily?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  getTcsbankReport(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    console.log('Query string options:', options);
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report');
    return this.http.get(`${resourceUrl}/tcs/bank?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  exportRitReport(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report');
    return this.http.get(`${resourceUrl}/rit/export?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  exportRitReportWithCustomQuery(queryString: string) {
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report');
    return this.http.get(`${resourceUrl}/rit/export?${queryString}`, {
      responseType: 'arraybuffer',
    });
  }
  exportTcsReport(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report');
    return this.http.get(`${resourceUrl}/tcs/daily/export?${options}`, {
      responseType: 'arraybuffer',
    });
  }

  exportTcsbankReport(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report');
    return this.http.get(`${resourceUrl}/tcs/bank/export?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  getPSDsectionA(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    console.log('Query string options:', options);
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report/psd');
    return this.http.get(`${resourceUrl}/section-1?${options}`);
  }

  exportPSDsectionA(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('admin/report/psd');
    return this.http.get(`${resourceUrl}/section-1/export?${options}`, {
      responseType: 'arraybuffer',
    });
  }
  // Add this method to CbsReportService
  getEodReport(filter: IEodReportFilter): Observable<any> {
    const params = new HttpParams()
      .set('year', filter.year || '')
      .set('month', filter.month || '');
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('send-money');
    return this.http.get(`${resourceUrl}/eod/summary`, { params });
  }

  startTrustFundEod(): Observable<any> {
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('send-money');
    return this.http.get(`${resourceUrl}/trust-fund/start-eod`);
  }

  startMultipleTrustFundEod(data: any): Observable<any> {
    const params = new HttpParams().set('endDate', data.endDate);
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('send-money');
    return this.http.get(`${resourceUrl}/trust-fund/start-multiple-eod`, {
      params,
    });
  }

  startGLAccountEod(): Observable<any> {
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('send-money');
    return this.http.get(`${resourceUrl}/trust-fund/core/gl-account/start-eod`);
  }

  startMultipleGLAccountEod(data: any): Observable<any> {
    const params = new HttpParams().set('endDate', data.endDate);
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('send-money');
    return this.http.get(
      `${resourceUrl}/trust-fund/core/gl-account/start-multiple-eod`,
      { params }
    );
  }

  startSavingAndGLAccountEod(): Observable<any> {
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('send-money');
    return this.http.get(
      `${resourceUrl}/trust-fund/core/savings-gl-account/start-eod`
    );
  }

  startMultipleSavingAndGLAccountEod(data: any): Observable<any> {
    const params = new HttpParams().set('endDate', data.endDate);
    const resourceUrl =
      this.applicationConfigService.getEndpointFor('send-money');
    return this.http.get(
      `${resourceUrl}/trust-fund/core/savings-gl-account/start-multiple-eod`,
      { params }
    );
  }

  getUserStatement(
    userIdentity: string,
    fromDate: string,
    toDate: string
  ): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor(
      `user/transaction-history/statement/${userIdentity}/read`
    );
    return this.http.get<any>(`${url}?fromDate=${fromDate}&toDate=${toDate}`);
  }

  getStatisticalDashboard(query: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get(
      `${this.applicationConfigService.getEndpointFor(
        'user/statistical-dashboard'
      )}?${options}`
    );
  }

  getUserTransactionHistory(
    userIdentity: string,
    fromDate: string,
    toDate: string,
    query: any
  ): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const url = this.applicationConfigService.getEndpointFor(
      `report/account-statement/generate-transaction-history/${userIdentity}`
    );
    return this.http.get<any>(
      `${url}?startDate=${fromDate}&endDate=${toDate}&${options}`
    );
  }

  getAccountStatementSummary(
    userIdentity: string,
    query: any
  ): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get(
      `${this.applicationConfigService.getEndpointFor(
        `report/account-statement/generate-summary/${userIdentity}`
      )}?${options}`
    );
  }

  exportStatementReport(walletNo: string, query: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';

    // this.resourceUrl = this.applicationConfigService.getEndpointFor(
    //   `report/account-statement/export/${walletNo}`
    // );

    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      `report/account-statement/portal/generate/pdf/${walletNo}`
    );

    const api = `${this.resourceUrl}?${options}`;

    return this.http.get(api);
  }

  getReportList(query: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const url = this.applicationConfigService.getEndpointFor(
      `report/dynamic-report/all`
    );
    return this.http.get<any>(`${url}?${options}`);
  }

  /**
   * Downloads a report file from the given URL
   * @param url - The download URL (can be relative or absolute)
   * @param fileName - Optional custom filename
   * @returns Observable containing the HTTP response with blob data
   */
  downloadReportFile(
    url: string,
    fileName?: string
  ): Observable<HttpResponse<Blob>> {
    // Handle relative and absolute URLs
    const downloadUrl = url.startsWith('http')
      ? url
      : this.applicationConfigService.getEndpointFor(url);

    return this.http.get(downloadUrl, {
      observe: 'response',
      responseType: 'blob',
    });
  }
}
