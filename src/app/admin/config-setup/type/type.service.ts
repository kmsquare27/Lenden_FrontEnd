import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITypeFilter } from './type.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Injectable({
  providedIn: 'root',
})
export class TypeService {
  private resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('user/merchant/type');
  }

  create(type: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}`, type);
  }

  update(id: number, type: any): Observable<any> {
    return this.http.put<any>(`${this.resourceUrl}/${id}`, type);
  }

  find(id: number): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${id}`);
  }

  query(filter?: ITypeFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(filter) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  list(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/list`);
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.resourceUrl}/${id}`);
  }

  makeRequestCreateType(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/merchant/type/save`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CREATE_MERCHANT_TYPE,
      remarks: 'New merchant type creation.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestUpdateType(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/merchant/type/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.UPDATE_MERCHANT_TYPE,
      remarks: 'Merchant type update.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestDeleteType(id: number, data: any, displayData: any, remarksDetails: any): Observable<any> {
      const payload = {
        data,
        displayData,
        remarksDetails,
        url: `/api/v1/user/merchant/type/${id}`,
        actionType: ActionTypeEnum.DELETE,
        featureCode: FeatureCodeEnum.DELETE_MERCHANT_TYPE,
        remarks: 'Merchant type delete request.'
      }
      return this.tempRequestService.makeRequest(payload);
    }
}
