import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IGroupFilter } from './group.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Injectable({
  providedIn: 'root',
})
export class GroupService {
  private resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('charge-and-fee/group');
  }

  create(group: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/save`, group);
  }

  update(group: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/update`, group);
  }

  find(id: number): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${id}`);
  }

  query(filter?: IGroupFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(filter) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  list(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/list`);
  }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.resourceUrl}/details/${id}`);
  }

  makeRequestCreateGroup(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/group/save`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_GROUP,
      remarks: 'New group creation.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestUpdateGroup(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/group/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_GROUP,
      remarks: 'Group update.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestDeleteGroup(id: number, data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/group/details/${id}`,
      actionType: ActionTypeEnum.DELETE,
      featureCode: FeatureCodeEnum.DELETE_GROUP,
      remarks: 'Group delete request.'
    }
    return this.tempRequestService.makeRequest(payload);
  }
}
