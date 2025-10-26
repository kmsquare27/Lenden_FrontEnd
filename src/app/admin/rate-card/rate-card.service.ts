import { HttpClient } from '@angular/common/http';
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
export class RateCardService {
  resourceUrl: any;
  requestUrl: any;
  transactionFeatureUrl: any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'charge-and-fee/rate-card'
    );
    this.requestUrl = this.applicationConfigService.getRequestUrlFor(
      'charge-and-fee/rate-card'
    );
    this.transactionFeatureUrl = this.applicationConfigService.getEndpointFor(
      'charge-and-fee/transaction-feature'
    );
  }

  find(id: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${id}/details`, {
      observe: 'response',
    });
  }

  query(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`, {
      observe: 'response',
    });
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/create`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_RATE_CARD,
      remarks: FeatureCodeEnum.ADD_RATE_CARD,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/update`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_RATE_CARD,
      remarks: FeatureCodeEnum.EDIT_RATE_CARD,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getTransactionFeatures(
    pageSize: number = 1000,
    pageNumber: number = 0
  ): Observable<any> {
    const params = `?pageSize=${pageSize}&pageNumber=${pageNumber}`;
    return this.http.get<any>(`${this.transactionFeatureUrl}/all${params}`, {
      observe: 'response',
    });
  }
}
