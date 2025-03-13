import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MerchantFilter } from './merchant-user.models';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MerchantUserService {
  private url = 'user/bulk-disbursement-portal/account';
  constructor(
    private http: HttpClient,
    protected tempRequestService: TempRequestService,
    private commonService: CommonService,
    private configService: ApplicationConfigService
  ) {}

  //need to change the api end poit of list view, the below function
  getList(query: MerchantFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(
      `${this.url}/all`,
      '/api/',
      'v1/'
    );

    return this.http.get(`${api}?userType=2&${queryStr}`);
  }

  validateUserCreation(payload: any) {
    const api = this.configService.getEndpointFor(
      `${this.url}/validate/create/request`
    );
    return this.http.post(`${api}`, payload);
  }

  createMerchantUser(data: any, displayData: any, remarksDetails: any) {
    const url = this.configService.getRequestUrlFor(`${this.url}/admin/create`);
    const payload = {
      data,
      displayData,
      remarksDetails,
      url,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CREATE_MERCHANT_ADMIN,
      remarks: FeatureCodeEnum.CREATE_MERCHANT_ADMIN,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  validateEditMerchant(data: any): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.url}/validate/update/request`
    );
    return this.http.post(url, data);
  }

  editMerchantUser(data: any, displayData: any, remarksDetails: any) {
    const url = this.configService.getRequestUrlFor(`${this.url}/update`);
    const payload = {
      data,
      displayData,
      remarksDetails,
      url,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_MERCHANT_ADMIN,
      remarks: FeatureCodeEnum.EDIT_MERCHANT_ADMIN,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getMerchantDetails(id: any) {
    const api = this.configService.getEndpointFor(
      `${this.url}/details/id/${id}`,
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  getMarchantUserRole() {
    const api = this.configService.getEndpointFor(
      `${this.url}/roles`,
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  sendResetEmail(merchantIdentity: string) {
    const api = this.configService.getEndpointFor(
      `user/user/request/reset/password/${merchantIdentity}`
    );
    return this.http.get(api, { observe: 'response' });
  }

  merchantAllMenus() {
    const api = this.configService.getEndpointFor(
      `merchant-bulk-disbursement/menu-permission/all/menu`
    );
    return this.http.get(api, { observe: 'response' });
  }

  merchantUserMenus(username: any) {
    const api = this.configService.getEndpointFor(
      `merchant-bulk-disbursement/menu-permission/accessible/${username}`
    );
    return this.http.get(api, { observe: 'response' });
  }

  merchantUserMenusByUser(username: any) {
    const api = this.configService.getEndpointFor(
      `merchant-bulk-disbursement/menu-permission/assigned/menus/${username}`
    );
    return this.http.get(api, { observe: 'response' });
  }

  updateMerchantUserMenus(data: any, displayData: any, remarksDetails: any) {
    const url = this.configService.getRequestUrlFor(
      `merchant-bulk-disbursement/menu-permission/create`
    );
    const payload = {
      data,
      url,
      displayData,
      remarksDetails,
      actionType: ActionTypeEnum.POST,
      featureCode: 'UPDATE_MERCHANT_MENU',
      remarks: 'UPDATE_MERCHANT_MENU',
    };
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`merchant-bulk-disbursement/menu-permission/create`);
    // return this.http.post(api, payload, { observe: 'response' });
  }

  getMenuLinkCodesWithAccess(menus: any): string[] {
    const resultArray: string[] = [];
    this.getMenuLinkCodesWithAccessRecursive(menus, resultArray);
    return resultArray;
  }

  private getMenuLinkCodesWithAccessRecursive(
    menuItems: any[],
    resultArray: string[]
  ): void {
    menuItems.forEach((item) => {
      if (item.hasAccess === 'Y') {
        resultArray.push(item.menuLinkCode);
      }
      if (item.menuResponses && item.menuResponses.length > 0) {
        this.getMenuLinkCodesWithAccessRecursive(
          item.menuResponses,
          resultArray
        );
      }
    });
  }
}
