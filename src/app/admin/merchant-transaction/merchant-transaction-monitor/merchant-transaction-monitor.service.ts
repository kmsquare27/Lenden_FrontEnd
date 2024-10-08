import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantTransactionFilter } from './merchant-transaction-monitor.model';

@Injectable({
  providedIn: 'root'
})
export class MerchantTransactionMonitorService {

  private url = 'merchant/transaction-history';
  constructor(private http: HttpClient, private commonService: CommonService, private configService: ApplicationConfigService) { }

  getTransactionList(query: MerchantTransactionFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/all`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`);
  }

  dashboard() {
    const api = this.configService.getEndpointFor(`${this.url}/summary`, '/api/', 'v1/');
    return this.http.get(api);
  }

  getTransactionDetails(referenceNo:any) {
    const api = this.configService.getEndpointFor(`${this.url}/${referenceNo}`, '/api/', 'v1/');
    return this.http.get(api);
  }

  exportTransactionHistory(queryModel?:MerchantTransactionFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const api = this.configService.getEndpointFor(`${this.url}/export`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`, {responseType:'arraybuffer'});
  }
}
