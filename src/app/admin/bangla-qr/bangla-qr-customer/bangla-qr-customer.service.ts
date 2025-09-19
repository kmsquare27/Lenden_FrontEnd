import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import {CommonService} from "../../../shared/services/common.service";
import {ApplicationConfigService} from "../../../core/config/application-config.service";
import {ITransactionDashboardFilter} from "../../transaction/transaction-monitor/transaction.service";
import {BanglaQrCustomerTransactionFilter} from "./bangla-qr-customer.model";

@Injectable({
  providedIn: 'root'
})
export class BanglaQrCustomerService {

  private url = 'customer/transaction/history';
  constructor(private http: HttpClient, private commonService: CommonService, private configService: ApplicationConfigService) { }

  getTransactionList(query: BanglaQrCustomerTransactionFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const getTransactionListUrl = this.configService.getEndpointFor('credit-card-bill-payment/admin/banglaqr/transaction-history/all');
    return this.http.get(`${getTransactionListUrl}?${queryStr}`);
  }
  /*getTransactionList(query: BanglaQrCustomerTransactionFilter) {
    const queryStr = this.commonService.toQueryString(query);
    /!*const api = this.configService.getEndpointFor(`${this.url}/all`, '/api/', 'v1/');*!/
    return this.http.get(`http://localhost:1002/api/v1/credit-card-bill-payment/admin/banglaqr/transaction-history/all?${queryStr}`);
  }*/

  dashboard(query: ITransactionDashboardFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/summary`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`);
  }


  getTransactionDetails(referenceNo:any) {
    const getTransactionDetailsUrl = this.configService.getEndpointFor('credit-card-bill-payment/admin/banglaqr/transaction-history/');
    return this.http.get(`${getTransactionDetailsUrl}${referenceNo}`);
  }
  /*getTransactionDetails(referenceNo:any) {
    //const getTransactionDetailsUrl = this.configService.getEndpointFor('credit-card-bill-payment/admin/banglaqr/transaction-history/');
    return this.http.get(`http://localhost:1002/api/v1/credit-card-bill-payment/admin/banglaqr/transaction-history/${referenceNo}`);
  }*/

  /*exportTransactionHistory(queryModel?:BanglaQrCustomerTransactionFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const api = this.configService.getEndpointFor(`${this.url}/export`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`, {responseType:'arraybuffer'});
  }*/
  exportTransactionHistory(queryModel?:BanglaQrCustomerTransactionFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const exportTransactionHistoryUrl = this.configService.getEndpointFor('credit-card-bill-payment/admin/banglaqr/transaction-history/export');
    return this.http.get(`${exportTransactionHistoryUrl}?${queryStr}`, {responseType:'arraybuffer'});
  }
}
