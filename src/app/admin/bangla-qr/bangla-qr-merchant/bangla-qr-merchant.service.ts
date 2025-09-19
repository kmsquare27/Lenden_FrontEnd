import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import {CommonService} from "../../../shared/services/common.service";
import {ApplicationConfigService} from "../../../core/config/application-config.service";
import {BanglaQrMerchantTransactionFilter} from "./bangla-qr-merchant.model";
import {IBanglaQrCodeList} from "../merchant-bangla-qr-code/merchant-bangla-qr-code.model";

@Injectable({
  providedIn: 'root'
})
export class BanglaQrMerchantService {
  private url = 'http://localhost:8089/api/v1/merchant/accounts/balance/report/all';
  constructor(private http: HttpClient, private commonService: CommonService, private configService: ApplicationConfigService) { }

  getTransactionList(query: BanglaQrMerchantTransactionFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const getTransactionListUrl = this.configService.getEndpointFor('credit-card-bill-payment/admin/banglaqr/transaction-history/all');
    return this.http.get(`${getTransactionListUrl}?${queryStr}`);
  }
 /* getTransactionList(query: BanglaQrMerchantTransactionFilter) {
    const queryStr = this.commonService.toQueryString(query);
   // const api = this.configService.getEndpointFor(`${this.url}/all`, '/api/', 'v1/');
    return this.http.get(`http://localhost:1002/api/v1/credit-card-bill-payment/admin/banglaqr/transaction-history/all?${queryStr}`);
  }*/
  getBanglaQRList(query: IBanglaQrCodeList) {
    const queryStr = this.commonService.toQueryString(query);
    //const api = this.configService.getEndpointFor(`${this.url}/all`, '/api/', 'v1/');
    return this.http.get(`http://localhost:8089/api/v1/merchant/bangla-qr/qr-code/list?${queryStr}`);
  }

  dashboard() {
    const api = this.configService.getEndpointFor(`${this.url}/summary`, '/api/', 'v1/');
    return this.http.get(api);
  }

  /*getTransactionDetails(referenceNo:any) {
    //const api = this.configService.getEndpointFor(`${this.url}/${referenceNo}`, '/api/', 'v1/');
    return this.http.get(`http://localhost:1002/api/v1/credit-card-bill-payment/admin/banglaqr/transaction-history/${referenceNo}`);
  }*/
  getTransactionDetails(referenceNo:any) {
    const getTransactionDetailsUrl = this.configService.getEndpointFor('credit-card-bill-payment/admin/banglaqr/transaction-history/');
    return this.http.get(`${getTransactionDetailsUrl}${referenceNo}`);
  }

/*  exportTransactionHistory(queryModel?:BanglaQrMerchantTransactionFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const api = this.configService.getEndpointFor(`${this.url}/export`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`, {responseType:'arraybuffer'});
  }*/
  exportTransactionHistory(queryModel?:BanglaQrMerchantTransactionFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const exportTransactionHistoryUrl = this.configService.getEndpointFor('credit-card-bill-payment/admin/banglaqr/transaction-history/export');
    return this.http.get(`${exportTransactionHistoryUrl}?${queryStr}`, {responseType:'arraybuffer'});
  }
}
