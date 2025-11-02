import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IGroupPermissionFilter, IGroupPermissionMatrix } from './group-permission.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Injectable({
  providedIn: 'root',
})
export class GroupPermissionService {
  private resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('charge-and-fee/groupPermission');
  }

  /**
   * GET /api/v1/charge-and-fee/groupPermission/all
   * Fetch all group permissions
   */
  getAll(filter?: IGroupPermissionFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(filter) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  /**
   * GET /api/v1/charge-and-fee/groupPermission/getMatrix/{groupCode}
   * Get permission matrix for a specific group
   */
  getMatrixByGroupCode(groupCode: string): Observable<any> {
    return this.http.get<IGroupPermissionMatrix>(`${this.resourceUrl}/getMatrix/${groupCode}`);
  }

  /**
   * POST /api/v1/charge-and-fee/groupPermission/save
   * Save/update group permissions
   */
  savePermissions(permission: IGroupPermissionMatrix): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/save`, permission);
  }

  /**
   * Make request for creating/updating group permissions (with maker-checker flow)
   */
  makeRequestSaveGroupPermission(data: any, displayData: any, remarksDetails: any, isEdit: boolean = false): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/charge-and-fee/groupPermission/save`,
      actionType: ActionTypeEnum.POST,
      featureCode: isEdit ? FeatureCodeEnum.EDIT_GROUP : FeatureCodeEnum.ADD_GROUP,
      remarks: isEdit ? 'Group permission update.' : 'New group permission creation.'
    };
    return this.tempRequestService.makeRequest(payload);
  }

  /**
   * Fetch list of all groups (for dropdown)
   */
  getGroupList(): Observable<any> {
    const groupResourceUrl = this.applicationConfigService.getEndpointFor('charge-and-fee/group');
    return this.http.get<any>(`${groupResourceUrl}/list`);
  }

  /**
   * Fetch list of user types
   */
  getUserTypeList(): Observable<any> {
    const metaResourceUrl = this.applicationConfigService.getEndpointFor('meta/dropdown');
    return this.http.get<any>(`${metaResourceUrl}?key=USER_TYPE`);
  }

  /**
   * GET /api/v1/charge-and-fee/groupPermission/getGroupFeature
   * Get features for a specific group and user type
   */
  getGroupFeature(userType: number, groupCode: string): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/getGroupFeature?userType=${userType}&groupCode=${groupCode}`);
  }

  /**
   * GET /api/v1/charge-and-fee/group/groupReceiver
   * Get receiver groups for a specific user type and group code
   */
  getGroupReceiver(userType: number, groupCode: string): Observable<any> {
    const groupResourceUrl = this.applicationConfigService.getEndpointFor('charge-and-fee/group');
    return this.http.get<any>(`${groupResourceUrl}/groupReceiver?userType=${userType}&groupCode=${groupCode}`);
  }
}
