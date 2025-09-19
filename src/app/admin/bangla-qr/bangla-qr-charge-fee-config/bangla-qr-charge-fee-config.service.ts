import { Injectable } from '@angular/core';
import { HttpClient, HttpResponse } from "@angular/common/http";
import {CommonService} from "../../../shared/services/common.service";
import {TempRequestService} from "../../../core/services/temp-request.service";
import {ApplicationConfigService} from "../../../core/config/application-config.service";
import {Observable} from "rxjs";
import {ActionTypeEnum} from "../../../shared/Entity/action-type.enum";
import {FeatureCodeEnum} from "../../../shared/Entity/feature-code.enum";

@Injectable({
  providedIn: 'root'
})
export class BanglaQrChargeFeeConfigService {
  protected resourceUrl = 'assets/demo/data/transaction-category.json';
  protected requestUrl: any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('charge-and-fee/transaction-config-selector');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('charge-and-fee/transaction-config-selector');
  }


  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/add`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TRANSACTION_CONFIG_SELECTOR,
      remarks: FeatureCodeEnum.ADD_TRANSACTION_CONFIG_SELECTOR
    }
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TRANSACTION_CONFIG_SELECTOR,
      remarks: FeatureCodeEnum.EDIT_TRANSACTION_CONFIG_SELECTOR,
    }
    return this.tempRequestService.makeRequest(payload);
  }

  partialUpdate(transactionCategory: any): Observable<any> {
    return this.http.patch<any>(
      `${this.resourceUrl}/${this.getTransactionCategoryIdentifier(transactionCategory)}`,
      transactionCategory,
      { observe: 'response' }
    );
  }

  find(id: string): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${id}`, { observe: 'response' });
  }

  query(query?: any): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  channelTypes(): Observable<any> {
    return this.http.get<any>(this.applicationConfigService.getEndpointFor(`meta/channel-type/list`), { observe: 'response' });
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  getTransactionCategoryIdentifier(transactionCategory: Pick<any, 'id'>): number {
    return transactionCategory.id;
  }
}
