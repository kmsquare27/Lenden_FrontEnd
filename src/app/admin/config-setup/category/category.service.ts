import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICategoryFilter } from './category.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Injectable({
  providedIn: 'root',
})
export class CategoryService {
  private resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'user/merchant/category'
    );
  }

  create(category: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/save`, category);
  }

  update(id: number, category: any): Observable<any> {
    return this.http.put<any>(`${this.resourceUrl}/update`, category);
  }

  query(filter?: ICategoryFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(filter) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  list(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/list`);
  }

  // delete(id: number): Observable<any> {
  //   return this.http.delete<any>(`${this.resourceUrl}/${id}`);
  // }

  makeRequestCreateType(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/merchant/category/save`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CREATE_MERCHANT_CATEGORY,
      remarks: 'New merchant category creation.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestUpdateType(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/merchant/category/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.UPDATE_MERCHANT_CATEGORY,
      remarks: 'Merchant category update.'
    }
    return this.tempRequestService.makeRequest(payload);
  }
}
