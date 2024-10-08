import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITransactionHistoryResponse } from './models/ITransactionHistoryResponse';
import { DepositAddMoneyFilter, DisputeFilter } from './models/disputeFilter';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { IMerchantRegistered, IMerchantRequest } from '../merchant/merchant-registered/merchant-registered.model';
import { EntityResponseTypeRegistered, EntityResponseTypeRequest } from '../merchant/merchant.service';

@Injectable({
  providedIn: 'root',
})
export class CustomerCareManagmentService {
  protected resourceUrl = 'assets/demo/data/customer.json';
  protected merchantResourceUrl = 'assets/demo/data/merchant.json';
  protected merchantRequestUrl: any;
  protected merchantResourceUrl2 :any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    private configService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,

  ) {
    this.resourceUrl = this.configService.getEndpointFor('customer');
    this.merchantResourceUrl = this.configService.getEndpointFor('merchant');
    this.merchantRequestUrl = this.configService.getRequestUrlFor('merchant');
  }
  getTransactionHistory(query: DisputeFilter):Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
    return this.http.get<any>(`${this.resourceUrl}/dispute/history?${queryStr}`);
  }

  getTransactionByTransactionRefNo(transactionRef:String):Observable<any>{
    return this.http.get<any>(`${this.resourceUrl}/dispute/transaction/history/${transactionRef}`);
  }

  getPersonalInfo(walletNo?: string): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${walletNo}`)
  }


    generateTempPassword(body: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/forgot/password/customer/care/generate/password`,
      body,
      { observe: 'response' }
    );
  }

  customerInfoForPinReset(
    userIdentity: any
      ): Observable<any> {
    return this.http.get<any>(
      `${this.resourceUrl}/forgot/password/${userIdentity}/information/all`,
      { observe: 'response' }
    );
  }


  getRegisteredMerchantDetails(userIdentity:any):Observable<EntityResponseTypeRegistered>{
    return this.http.get<IMerchantRegistered>(`${this.merchantResourceUrl}/registered/details/${userIdentity}`, { observe: 'response' });
  }


  query(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.merchantResourceUrl}/all?${options}`, { observe: 'response' });
  }

  findMerchantRequest(userIdentity: string): Observable<EntityResponseTypeRequest> {
    return this.http.get<IMerchantRequest>(`${this.merchantResourceUrl}/request/${userIdentity}`, { observe: 'response' });
  }

  findMerchantRegistered(userIdentity: string): Observable<EntityResponseTypeRegistered> {
    return this.http.get<IMerchantRegistered>(`${this.merchantResourceUrl}/details/${userIdentity}`, { observe: 'response' });
  }

  generateTempPasswordForMerchant(body: any): Observable<any> {
    return this.http.post<any>(`${this.merchantResourceUrl}/forgot/password/customer/care/generate/password`, body, { observe: 'response' });
  }


  generateFormPDF(userIdentity: string) {
    return this.http.get(`${this.resourceUrl}/list/statement/${userIdentity}`, { responseType: 'arraybuffer' });
  }

  getPinResetHistoryList(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/forgot/password/customer/care/change/password/history?${options}`, { observe: 'response' });
  }


  //#region add money & transfer money
  undoSavingsTransaction(transactionId: any, accountId: any, userIdentity: any, txnId: any): Observable<any> {

    const payload = {
      transactionId,
      accountId,
      userIdentity,
      txnId
    }
    return this.http.post<any>(`${this.resourceUrl}/dispute/undo`, payload);
  }

  pendingToSuccessTransaction(txnId: any, fiTxnId: any, userIdentity: any ): Observable<any> {

    const payload = {
      txnId,
      fiTxnId,
      userIdentity

    }
    return this.http.post<any>(`${this.resourceUrl}/dispute/transaction-history/update`, payload);
  }

  getAllFailedAndPendingTransactionHistory(query: DepositAddMoneyFilter):Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
    return this.http.get<any>(`${this.resourceUrl}/dispute/failed-pending/add-money/history?${queryStr}`);
  }

  depositAddMoneyFromBank(transactionRef:String):Observable<any>{
    let txnId= transactionRef;
      return this.http.post<any>(`${this.resourceUrl}/dispute/deposit/add-money-from-bank`,txnId);

  }

  //#endregion add money & transfer money
}
