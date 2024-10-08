import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TransactionFilter } from './transaction-monitor.models';
export class ITransactionDashboardFilter {
  fromDate?: any | null;
  toDate?: any | null;
}

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private url = 'customer/transaction/history';
  constructor(private http: HttpClient, private commonService: CommonService, private configService: ApplicationConfigService) { }

  getTransactionList(query: TransactionFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/all`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`);
  }

  dashboard(query: ITransactionDashboardFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/summary`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`);
  }

  getTransactionDetails(referenceNo:any) {
    const api = this.configService.getEndpointFor(`${this.url}/${referenceNo}`, '/api/', 'v1/');
    return this.http.get(api);
  }

  exportTransactionHistory(queryModel?:TransactionFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const api = this.configService.getEndpointFor(`${this.url}/export`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`, {responseType:'arraybuffer'});
  }
}
