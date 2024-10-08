import { Injectable } from '@angular/core';
import {
  IRequestHistory,
  RequestHistoryFilter,
} from './debit-card-operations-pending-request/debit-card-operations-pending-request.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { HttpClient } from '@angular/common/http';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { Observable } from 'rxjs';
import {
  ITransactionHistory,
  TransactionHistoryFilter,
} from './debit-card-operations-transaction-history/debit-card-operations-transaction-history.model';
import {
  CardChargeFeeHistoryFilter,
  ICardChargeFeeHistory,
} from './debit-card-operations-card-charge-history/debit-card-operations-card-charge-fee-history.model';

@Injectable({
  providedIn: 'root',
})
export class DebitCardOpeartionsService {
  protected requestUrl: any;

  private url = 'cobranded-card-money-withdraw/client-feature-config';
  constructor(
    private commonService: CommonService,
    private configService: ApplicationConfigService,
    private http: HttpClient,
    protected tempRequestService: TempRequestService
  ) {
    this.requestUrl = this.configService.getRequestUrlFor(
      'cobranded-card-money-withdraw/client-feature-config'
    );
  }

  getRequestHistoryList(query?: any): Observable<IRequestHistory[]> {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/requisition`,
      '/api/',
      'v1/'
    );
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${api}?${options}`);
  }

  exportCardRequisitionHistory(queryModel?: RequestHistoryFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/export-card-requisition-history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${queryStr}`, { responseType: 'arraybuffer' });
  }

  exportCardChargeHistory(queryModel?: CardChargeFeeHistoryFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/export-card-charge-history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${queryStr}`, { responseType: 'arraybuffer' });
  }

  exportTransactionHistory(queryModel?: TransactionHistoryFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/export-transaction-history`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${api}?${queryStr}`, { responseType: 'arraybuffer' });
  }

  getCardNetworkList() {
    const api = this.configService.getEndpointFor(
      `${this.url}/card-network-list`,
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  getBankList() {
    const api = this.configService.getEndpointFor(
      `${this.url}/active-bank-name-list`,
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  getChargeDeductionPeriodList() {
    const api = this.configService.getEndpointFor(
      `${this.url}/charge-deduction-period`,
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  getCardTypeList() {
    const api = this.configService.getEndpointFor(
      `${this.url}/card-type-list`,
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  createBankConfigMaker(
    data: any,
    displayData: any,
    remarksDetails: any,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/create`,
      actionType: ActionTypeEnum.POST,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  createRequisitionRectificationMaker(
    id: any,
    data: any,
    displayData: any,
    remarksDetails: any,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/cobranded-card-money-withdraw/admin-portal/update/card-requisition/${id}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  query(query?: any): Observable<any[]> {
    const api = this.configService.getEndpointFor(
      `${this.url}/list`,
      '/api/',
      'v1/'
    );
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${api}?${options}`);
  }

  partialUpdate(id: number, data: any): Observable<any> {
    const api = this.configService.getEndpointFor(
      `${this.url}/details/${id}`,
      '/api/',
      'v1/'
    );
    return this.http.patch<any>(`${api}`, data, { observe: 'response' });
  }

  submitBankActivityStateToMaker(
    id: number,
    data: any,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      url: `/api/v1/${this.url}/details/${id}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getCardRequisitionDetails(id: number): Observable<any> {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/requisition/details/${id}`,
      '/api/',
      'v1/'
    );
    return this.http.get<any>(`${api}`);
  }

  cardRequisitionStatusUpdate(data: any): Observable<any> {
    const api = this.configService.getEndpointFor(
      'cobranded-card-money-withdraw/admin-portal/requisition/status-update',
      '/api/',
      'v1/'
    );
    return this.http.post<any>(`${api}`, data, { observe: 'response' });
  }

  cardActivityStatusUpdate(id: number, data: any): Observable<any> {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/requisition/card-activity-update/${id}`,
      '/api/',
      'v1/'
    );
    return this.http.patch<any>(`${api}`, data, { observe: 'response' });
  }

  getCardActivationList() {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/card-activation-status`,
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  getCardList(query?: any): Observable<IRequestHistory[]> {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/card-list`,
      '/api/',
      'v1/'
    );
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${api}?${options}`);
  }

  getTransactionHistoryList(query?: any): Observable<ITransactionHistory[]> {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/transaction-history`,
      '/api/',
      'v1/'
    );
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${api}?${options}`);
  }

  getCardChargeFeeHistoryList(
    query?: any
  ): Observable<ICardChargeFeeHistory[]> {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/card-charge-fee-history`,
      '/api/',
      'v1/'
    );
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${api}?${options}`);
  }

  getDashboardData(query?: any) {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/dashboard`,
      '/api/',
      'v1/'
    );
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${api}?${options}`);
  }

  editCardRequisitionInfo(data: any, id: number) {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/admin-portal/update/card-requisition/${id}`,
      '/api/',
      'v1/'
    );
    return this.http.put(api, data, { observe: 'response' });
  }

  getNomineeRelationShipList() {
    const api = this.configService.getEndpointFor(
      'cobranded-card-money-withdraw/admin-portal/nominee-relationship-list',
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  getWalletTypeList() {
    const api = this.configService.getEndpointFor(
      'cobranded-card-money-withdraw/admin-portal/wallet-type-list',
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  updateBankConfigInfoToMaker(
    id: number,
    data: any,
    displayData: any,
    remarksDetails: any,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/cobranded-card-money-withdraw/client-feature-config/update/${id}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getBankConfigDetails(id: number): Observable<any> {
    const api = this.configService.getEndpointFor(
      `cobranded-card-money-withdraw/client-feature-config/details/${id}`,
      '/api/',
      'v1/'
    );
    return this.http.get<any>(`${api}`);
  }
}
