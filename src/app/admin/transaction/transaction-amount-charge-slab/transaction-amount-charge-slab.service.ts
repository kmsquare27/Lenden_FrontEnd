import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root',
})
export class TransactionAmountChargeSlabService {
  protected resourceUrl: any;
  protected requestUrl: any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'charge-and-fee/transaction-amount-charge'
    );
    this.requestUrl = this.applicationConfigService.getRequestUrlFor(
      'charge-and-fee/transaction-amount-charge'
    );
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/batch-update-group`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TRANSACTION_AMOUNT_CHARGE_SLAB,
      remarks: FeatureCodeEnum.ADD_TRANSACTION_AMOUNT_CHARGE_SLAB,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/batch-update-group`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TRANSACTION_AMOUNT_CHARGE_SLAB,
      remarks: FeatureCodeEnum.EDIT_TRANSACTION_AMOUNT_CHARGE_SLAB,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  partialUpdate(transactionCategory: any): Observable<any> {
    return this.http.patch<any>(
      `${this.resourceUrl}/${this.getTransactionCategoryIdentifier(
        transactionCategory
      )}`,
      transactionCategory,
      { observe: 'response' }
    );
  }

  find(id: string): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${id}`, {
      observe: 'response',
    });
  }

  query(query?: any): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  channelTypes(): Observable<any> {
    return this.http.get<any>(
      this.applicationConfigService.getEndpointFor(`meta/channel-type/list`),
      { observe: 'response' }
    );
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, {
      observe: 'response',
    });
  }

  getTransactionCategoryIdentifier(
    transactionCategory: Pick<any, 'id'>
  ): number {
    return transactionCategory.id;
  }

  getByTransactionFeatureCode(code: string): Observable<any> {
    return this.http.get<any>(
      `${this.resourceUrl}/all?transactionFeatureCode=${encodeURIComponent(
        code
      )}`
    );
  }

  getDetailsByTransactionFeatureCode(filter: any): Observable<any> {
    return this.http.get<any>(
      `${this.resourceUrl}/details?transactionFeatureCode=${encodeURIComponent(
        filter.transactionFeatureCode
      )}&senderGroup=${encodeURIComponent(
        filter.senderGroup
      )}&receiverGroup=${encodeURIComponent(filter.receiverGroup)}`
    );
  }
}
