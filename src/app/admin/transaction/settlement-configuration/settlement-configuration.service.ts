import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { CommonService } from '../../../shared/services/common.service';
import { ApplicationConfigService } from '../../../core/config/application-config.service';
import { TempRequestService } from '../../../core/services/temp-request.service';
import { ActionTypeEnum } from '../../../shared/Entity/action-type.enum';
import { FeatureCodeEnum } from '../../../shared/Entity/feature-code.enum';
import { SettlementGetResponse } from '../../reconciliation/settlement/settlement-response.interface';

@Injectable({
  providedIn: 'root',
})
export class SettlementConfigurationService {
  private transactionFeatures = new BehaviorSubject<any[]>([]);
  private glAccounts = new BehaviorSubject<any[]>([]);
  transactionFeatures$ = this.transactionFeatures.asObservable();
  glAccounts$ = this.glAccounts.asObservable();

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {}

  setTransactionFeatures(data: any[]) {
    this.transactionFeatures.next(data);
  }

  setGLAccounts(data: any[]) {
    this.glAccounts.next(data);
  }

  getSettlementConfigurationList(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query);
    const queryString = options ? `?${options}` : '';
    return this.http.get<any[]>(
      `${this.applicationConfigService.getEndpointFor(
        'charge-and-fee/gl-to-gl-configuration/list'
      )}${queryString}`
    );
  }
  getSettlementConfigurationById(id: number): Observable<any> {
    return this.http.get(
      `${this.applicationConfigService.getEndpointFor(
        'payment/settlement-configuration/details'
      )}/${id}`
    );
  }

  getGltoGlConfigurationById(id: number): Observable<any> {
    return this.http.get(
      `${this.applicationConfigService.getEndpointFor(
        'charge-and-fee/gl-to-gl-configuration/details'
      )}/${id}`
    );
  }

  createSettlementConfiguration(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/gl-to-gl-configuration/create`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.GL_TO_GL_TRANSFER_CONFIGURATION_CREATE,
      remarks: FeatureCodeEnum.GL_TO_GL_TRANSFER_CONFIGURATION_CREATE,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  updateSettlementConfiguration(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/gl-to-gl-configuration/update`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.GL_TO_GL_TRANSFER_CONFIGURATION_UPDATE,
      remarks: FeatureCodeEnum.GL_TO_GL_TRANSFER_CONFIGURATION_UPDATE,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getSettlementList(query?: any): Observable<SettlementGetResponse> {
    const options: any = this.commonService.toQueryString(query);
    const queryString = options ? `?${options}` : '';
    const url = this.applicationConfigService.getEndpointFor(
      'payment/settlement/list'
    );
    return this.http.get<SettlementGetResponse>(`${url}${queryString}`);
  }

  getSettlementConfigDetailsById(
    id: number
  ): Observable<SettlementGetResponse> {
    const url = this.applicationConfigService.getEndpointFor(
      `payment/settlement-configuration/details/${id}`
    );
    return this.http.get<SettlementGetResponse>(url);
  }

  mapAccountsNames(list: any[] = [], glAccounts: any[] = []) {
    if (glAccounts.length > 0 && list.length > 0) {
      list.forEach((item: any) => {
        const liabilityAccount = glAccounts.find(
          (account) => +account.id === +item.liabilityAccountId
        );

        item.liabilityAccountName =
          `${liabilityAccount?.name} (${liabilityAccount?.glCode})` || '';

        const tcsAccount = glAccounts.find(
          (account) => +account.id === +item.tcsAccountId
        );

        item.tcsAccountName =
          `${tcsAccount?.name} (${tcsAccount?.glCode})` || '';
      });
    } else if (list.length > 0) {
      list.forEach((item: any) => {
        item.liabilityAccountName = '';
        item.tcsAccountName = '';
      });
    }
  }
}
