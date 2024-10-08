import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root'
})
export class AggregatorService {

  resourceUrl: any;
  requestUrl: any

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('payment/bill/aggregators');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('payment/bill/aggregators');
  }

  find(groupCode: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${groupCode}`, { observe: 'response' });
  }

  query(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`, { observe: 'response' });
  }

  create(data: any): Observable<any> {
    const payload = {
      data,
      url: `${this.requestUrl}/integrate`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_AGGREGATOR,
      remarks: FeatureCodeEnum.ADD_AGGREGATOR
    }
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: any): Observable<any> {
    const payload = {
      data,
      url: `${this.requestUrl}/update`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_AGGREGATOR,
      remarks: FeatureCodeEnum.EDIT_AGGREGATOR
    }
    return this.tempRequestService.makeRequest(payload);
  }
}
