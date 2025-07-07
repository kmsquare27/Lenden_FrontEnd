import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import {
  IFraudRule,
  IFraudRuleFilter,
  ISuspiciousFilter,
  ISuspiciousInfo,
} from './fraud.model';

@Injectable({ providedIn: 'root' })
export class FraudService {
  protected resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('');
  }

  create(
    data: IFraudRule,
    displayData: any,
    remarksDetails: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/admin/fraud-rule-config/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_FRAUD_RULE,
      remarks: 'ADD_FRAUD_RULE',
    };
    return this.tempRequestService.makeRequest(payload);
  }

  update(
    data: IFraudRule,
    displayData: any,
    remarksDetails: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/admin/fraud-rule-config/update',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_FRAUD_RULE,
      remarks: 'EDIT_FRAUD_RULE',
    };
    return this.tempRequestService.makeRequest(payload);
  }

  updateSuspiciousWallet(
    data: ISuspiciousInfo,
    displayData: any,
    remarksDetails: string
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/admin/suspicious-wallet/update',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ACTION_ON_SUSPICIOUS_WALLET,
      remarks: 'UPDATE_SUSPICIOUS_WALLET_STATUS',
    };
    return this.tempRequestService.makeRequest(payload);
  }

  find(id: string): Observable<any> {
    return this.http.get<any>(
      `${this.resourceUrl}admin/fraud-rule-config/details/${id}`,
      { observe: 'response' }
    );
  }

  query(query?: IFraudRuleFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any>(
      `${this.resourceUrl}admin/fraud-rule-config/list?${options}`
    );
  }

  querySuspicious(query?: ISuspiciousFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any>(
      `${this.resourceUrl}admin/suspicious-wallet/list?${options}`
    );
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, {
      observe: 'response',
    });
  }

  getTransactionFeatures(userTypeCode: number): Observable<any> {
    return this.http.get(
      `${this.resourceUrl}charge-and-fee/transaction-feature/transactional/list/${userTypeCode}`
    );
  }
}
