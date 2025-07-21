import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IMappedResponseList,
  IMultiWalletChargeConfigList,
} from './multi-wallet-charge-config/multi-wallet-charge-config.model';
import { AccountResponse } from '../dispute-management/dispute-management.model';
import { MultiWalletFeatureConfigFilter } from './multi-wallet-feature-config/multi-wallet-feature-config.model';

@Injectable({
  providedIn: 'root',
})
export class MultiWalletService {
  protected multiWalletServiceRequestUrl: any;
  protected chargeConfigServiceRequestUrl: any;
  private listUrl: string;
  private accountUrl: string;
  private getSpecific: string;

  protected featureConfigUrl = 'charge-and-fee';

  private url = 'cobranded-card-money-withdraw/client-feature-config';
  constructor(
    private commonService: CommonService,
    private configService: ApplicationConfigService,
    private http: HttpClient,
    protected tempRequestService: TempRequestService
  ) {
    this.multiWalletServiceRequestUrl =
      this.configService.getEndpointFor('multi-wallet');
    this.chargeConfigServiceRequestUrl = this.configService.getEndpointFor(
      'charge-and-fee/multi-wallet'
    );
    this.listUrl = this.configService.getEndpointFor(
      'multi-wallet/feature-wallet-mapping/getAll'
    );
    this.accountUrl = this.configService.getEndpointFor('admin/me');
    this.getSpecific = this.configService.getEndpointFor(
      'multi-wallet/feature-wallet-mapping'
    );
  }

  getWalletListByUserType(userType: number): Observable<any> {
    const api = `${this.multiWalletServiceRequestUrl}/wallet/get-list-by-user-type/${userType}`;
    return this.http.get<any>(`${api}`);
  }

  getMultiWalletChargeConfigList(
    query?: any
  ): Observable<IMultiWalletChargeConfigList[]> {
    const api = `${this.chargeConfigServiceRequestUrl}/charge/config`;
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${api}?${options}`);
  }

  getMultiWalletMappedFeatureList(
    query?: any
  ): Observable<IMappedResponseList[]> {
    const api = this.configService.getEndpointFor(
      `${this.featureConfigUrl}/transaction-config/transaction-feature-list`
    );
    const options: any = this.commonService.toQueryString(query);
    if (options) {
      return this.http.get<any[]>(`${api}?${options}`);
    }
    return this.http.get<any[]>(`${api}`);
  }

  createMultiWalletChargeConfigMaker(
    data: any,
    displayData: any,
    remarksDetails: any,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/multi-wallet/charge/config`,
      actionType: ActionTypeEnum.POST,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getWalletListInfo(
    query?: MultiWalletFeatureConfigFilter
  ): Observable<IMappedResponseList[]> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const api = `${this.multiWalletServiceRequestUrl}/wallet/list`;
    return this.http.get<any[]>(`${api}?${options}`);
  }
  getWalletListForSlab(query: {
    userType: number;
  }): Observable<IMappedResponseList[]> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const api = `${this.multiWalletServiceRequestUrl}/wallet/list`;
    return this.http.get<any[]>(`${api}?${options}`);
  }

  getMultiWalletServiceConnectivity(query?: any): Observable<any> {
    const api = `${this.multiWalletServiceRequestUrl}`;
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${api}?${options}`);
  }

  updateMultiWalletChargeConfigMaker(
    data: any,
    displayData: any,
    remarksDetails: any,
    transactionFeatureCode: any,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/multi-wallet/charge/config/${transactionFeatureCode}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getMultiWalletChargeConfigDetails(featureCode: string): Observable<any> {
    const api = `${this.chargeConfigServiceRequestUrl}/charge/config/${featureCode}`;
    return this.http.get<any>(`${api}`);
  }

  createMultiWalletFeatureConfigMaker(
    data: any,
    displayData: any,
    remarksDetails: any,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/multi-wallet/feature/config`,
      actionType: ActionTypeEnum.POST,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getMultiWalletFeatureConfigList(
    query?: any
  ): Observable<IMultiWalletChargeConfigList[]> {
    console.log('calling from feature list');
    console.log(query);

    return this.http.post<IMultiWalletChargeConfigList[]>(
      this.listUrl,
      query || {}
    );
  }

  getMultiWalletFeatureConfigDetails(id: number): Observable<any> {
    const api = `${this.chargeConfigServiceRequestUrl}/feature/config/${id}`;
    return this.http.get<any>(`${api}`);
  }

  getWalletInfo(id: number): Observable<any[]> {
    const api = `${this.multiWalletServiceRequestUrl}/wallet/details/${id}`;
    return this.http.get<any[]>(`${api}`);
  }

  updateMultiWalletFeatureConfigMaker(
    id: number,
    data: any,
    displayData: any,
    remarksDetails: any,
    featureCode: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/multi-wallet/feature/config/${id}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  updateMultiWalletMaker(
    id: number,
    data: any,
    displayData: any,
    remarksDetails: any,
    featureCode: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/multi-wallet/wallet/details/${id}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  createMultiWalletMaker(
    data: any,
    displayData: any,
    remarksDetails: any,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/multi-wallet/wallet/create`,
      actionType: ActionTypeEnum.POST,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  getFeatureList(): Observable<any> {
    const api = this.configService.getEndpointFor(
      `${this.featureConfigUrl}/transaction-config/transaction-feature-list`
    );
    return this.http.get(api);
  }
  fetchAccount(): Observable<AccountResponse> {
    return this.http.get<AccountResponse>(this.accountUrl);
  }
  createFeatureConfig(
    data: any,
    displayData: string,
    remarksDetails: string,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/multi-wallet/feature-wallet-mapping`,
      actionType: ActionTypeEnum.POST,
      featureCode: featureCode,
      remarks: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getFeatureConfigDetails(id: string): Observable<any> {
    return this.http.get(`${this.getSpecific}/${id}`);
  }
  updateFeatureConfig(
    data: any,
    displayData: string,
    remarksDetails: string,
    featureCode: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/multi-wallet/feature-wallet-mapping`,
      actionType: ActionTypeEnum.PUT,
      featureCode: featureCode,
    };
    return this.tempRequestService.makeRequest(payload);
  }
}
