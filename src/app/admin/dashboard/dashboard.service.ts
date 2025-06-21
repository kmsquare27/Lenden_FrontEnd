import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { formatDate } from 'src/app/shared/common/common.constant';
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
      `user/admin/dashboard/user-status`,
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
    return this.http.get(`${api}?${options}&userType=1`);
  }
  getTotalMerchantTransactionHistory(query: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(
      `user/total/transaction/history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${options}&userType=2`);
  }
  getCustomerHourlyTransactionHistory(query: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(
      `user/hourly/transaction/history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${options}&userType=1`);
  }
  getMerchantHourlyTransactionHistory(query: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(
      `user/hourly/transaction/history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${options}&userType=2`);
  }
  getUserStatus(): Observable<any> {
    const api = this.configService.getEndpointFor(
      'user/user-stats',
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }
  getTotalBalance() {
    const api = this.configService.getEndpointFor(
      'admin/dashboard/get-balance',
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?endDate=${formatDate(new Date())}`);
  }
}
