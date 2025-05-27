import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantChargeQueryModel } from 'src/app/shared/common/merchant-charge-query.model';

@Injectable({
  providedIn: 'root',
})
export class MerchantDetailsService {
  resourceUrl: any;
  resourceUrlBankList: any;
  chargeConfigStatus: string;
  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'user/onboarding-details'
    );
    this.resourceUrlBankList =
      this.applicationConfigService.getEndpointFor('user/bank/list');
    this.chargeConfigStatus = this.applicationConfigService.getEndpointFor(
      'charge-and-fee/transaction-amount-charge/configuration/status'
    );
  }

  getMerchantDetails(mobile: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${mobile}`, {
      observe: 'response',
    });
  }
  getMerchantBankList(mobile: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrlBankList}/${mobile}`, {
      observe: 'response',
    });
  }

  getMerchantChargeConfig(queryModel: MerchantChargeQueryModel) {
    let params = new HttpParams()
      .set('pageNumber', queryModel.pageNumber.toString())
      .set('pageSize', queryModel.pageSize.toString())
      .set('sortBy', queryModel.sortBy)
      .set('sortOrder', queryModel.sortOrder)
      .set('transactionFeatureCode', queryModel.transactionFeatureCode)
      .set('configurationType', queryModel.configurationType)
      .set('configurationIdentity', queryModel.configurationIdentity);

    return this.http.get(`${this.chargeConfigStatus}`, {
      params,
      observe: 'response',
    });
  }

  getMerchantChargeConfigStatus(mobile: string): Observable<any> {
    let params = new HttpParams()
      .set('transactionFeatureCode', 'PAYOUT_M')
      .set('configurationIdentity', mobile);

    return this.http.get(`${this.chargeConfigStatus}`, {
      params,
      observe: 'response',
    });
  }
}
