import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IGroupAssignFilter } from './group-assign.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Injectable({
  providedIn: 'root',
})
export class GroupAssignService {
  private resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('charge-and-fee/groupAssign');
  }

  create(groupAssign: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/save`, groupAssign);
  }

  update(groupAssign: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/update`, groupAssign);
  }

  find(id: number): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${id}`);
  }

  query(filter?: IGroupAssignFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(filter) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  list(): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/list`);
  }

  /**
   * Get users who are not in any group assignment filtered by user type
   * Endpoint: /api/v1/charge-and-fee/groupAssign/usersNotInGroupAssignment/{userType}
   */
  getUsersNotInGroupAssignment(userType: string): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/usersNotInGroupAssignment/${userType}`);
  }

  /**
   * Get group list by user id
   * Endpoint: /api/v1/groupListUserId/{userId}
   * Note: This endpoint is outside the charge-and-fee/groupAssign base, call absolute path.
   */
  // getGroupListByUserId(userId: string): Observable<any> {
  //   return this.http.get<any>(`/api/v1/groupListUserId/${userId}`);
  // }

  delete(id: number): Observable<any> {
    return this.http.delete<any>(`${this.resourceUrl}/details/${id}`);
  }

  makeRequestCreateGroupAssign(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/groupAssign/save`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CREATE_GROUP_ASSIGNMENT,
      remarks: 'New group assignment creation.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestUpdateGroupAssign(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/groupAssign/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.UPDATE_GROUP_ASSIGNMENT,
      remarks: 'Group assignment update.'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  makeRequestDeleteGroupAssign(id: number, data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/groupAssign/details/${id}`,
      actionType: ActionTypeEnum.DELETE,
      featureCode: FeatureCodeEnum.DELETE_GROUP_ASSIGNMENT,
      remarks: 'Group assignment delete request.'
    }
    return this.tempRequestService.makeRequest(payload);
  }
}
