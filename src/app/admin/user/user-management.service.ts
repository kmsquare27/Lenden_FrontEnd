import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { UserFilter } from './user.model';

@Injectable({
  providedIn: 'root'
})
export class UserManagementService {

  private testUrl = '/assets/demo/data/user.json'
  private url = 'admin/users';


  constructor(
    private http: HttpClient,
    private commonService:CommonService,
    protected tempRequestService: TempRequestService,
    private configService: ApplicationConfigService
  ) { }

  getUserList (query:UserFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}`);
    return this.http.get(`${api}?${queryStr}`);
  }

  create(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/admin/users',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_ADMIN_USER,
      remarks: 'ADD_ADMIN_USER'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  edit(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/admin/users',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_ADMIN_USER,
      remarks: 'EDIT_ADMIN_USER'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  getUserInformation(id:string) {
    const api = this.configService.getEndpointFor(`${this.url}/${id}`);
    return this.http.get(api);
  }

  sendResetEmail(id:string) {
    const api = this.configService.getEndpointFor(`admin/users/reset/${id}`);
    return this.http.get(api, { observe: 'response'});
  }

  getAdminRoleDropDown() {
    const roleUrl = "admin/role/list";
    const api = this.configService.getEndpointFor(`${roleUrl}`);
    return this.http.get(api);
  }
}
