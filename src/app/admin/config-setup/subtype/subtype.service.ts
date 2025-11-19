import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ISubTypeFilter } from './subtype.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Injectable({
  providedIn: 'root',
})
export class SubTypeService {
  private resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'user/merchant/subtype'
    );
  }

  create(subType: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}`, subType);
  }

  update(id: number, subType: any): Observable<any> {
    return this.http.put<any>(`${this.resourceUrl}/${id}`, subType);
  }

  makeRequestCreateType(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/merchant/subtype/save`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CREATE_MERCHANT_SUBTYPE,
      remarks: 'New merchant subtype creation.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestUpdateType(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/merchant/subtype/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.UPDATE_MERCHANT_SUBTYPE,
      remarks: 'Merchant subtype update.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  find(id: number): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${id}`);
  }

  query(filter?: ISubTypeFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(filter) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  list(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/list`);
  }

  listByTypeId(typeId: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/subtypeListBasedOnType/${typeId}`);
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.resourceUrl}/${id}`);
  }
}
