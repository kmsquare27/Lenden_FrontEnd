import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
export class ITransactionDashboardFilter {
  startDate?: any | null;
  endDate?: any | null;
}

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private coreUrl = 'user/transaction/history';
  constructor(
    private http: HttpClient,
    private commonService: CommonService,
    private configService: ApplicationConfigService
  ) {}

  getLedgerBalance() {
    const api = this.configService.getEndpointFor(
      `core/admin/dashboard/get-balance`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}`);
  }

  getCustomerEkycStatus() {
    const api = this.configService.getEndpointFor(
      `user/admin/dashboard/user-status`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}`);
  }

  getCustomerByGender() {
    const api = this.configService.getEndpointFor(
      `user/admin/dashboard/user-gender`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}`);
  }

  getMerchantEkycStatus() {
    const api = this.configService.getEndpointFor(
      `merchant/admin/dashboard/merchant-status`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}`);
  }
  getTotalCustomerTransactionHistory(query: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(
      `user/total/transaction/history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${options}`);
  }
  getTotalMerchantTransactionHistory(query: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(
      `merchant/transaction-history/total/transaction/history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${options}`);
  }
  getCustomerHourlyTransactionHistory(query: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(
      `user/hourly/transaction/history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${options}`);
  }
  getMerchantHourlyTransactionHistory(query: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(
      `merchant/transaction-history/hourly/transaction/history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${options}`);
  }
}
