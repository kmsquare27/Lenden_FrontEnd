import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { QueryModel } from 'src/app/shared/common/query.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root'
})
export class MerchantTransactionLimitConfigService {
  private url = 'merchant-charge-and-fee/transaction-config';
  constructor(
    private http:HttpClient,
    private commonService: CommonService,
    private configService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) { }

  getMerchantTransactionLimitList(query:QueryModel) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/all`, '/api/', 'v1/');
    
    return this.http.get(`${api}?${queryStr}`);
  }

  create(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/merchant-charge-and-fee/transaction-config/add',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_LIMIT_CONFIG,
      remarks: 'ADD_LIMIT_CONFIG'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/add`, '/api/', 'v1/');
    // return this.http.post(api, payload);
  }

  edit(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/merchant-charge-and-fee/transaction-config/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_LIMIT_CONFIG,
      remarks: 'EDIT_LIMIT_CONFIG'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/edit`, '/api/', 'v1/');
    // return this.http.post(api, payload);
  }

  getLimintconfigDetails(configCode:any) {
    const api = this.configService.getEndpointFor(`${this.url}/details/${configCode}`, '/api/', 'v1/');
    return this.http.get(api);
  }

  getCategoryCodeDropDown() {
    const api = this.configService.getEndpointFor(`${this.url}/transaction-category-list`, '/api/', 'v1/');
    return this.http.get(api);
  }

  getFeatureCodeDropDown() {
    const api = this.configService.getEndpointFor(`${this.url}/transaction-feature-list`, '/api/', 'v1/');
    return this.http.get(api);
  }

  chargeDeductionList() {
    const api = this.configService.getEndpointFor('merchant-charge-and-fee/charge-deduction/list'); 
    return this.http.get(api);
  }

  getGroupListDrowpDown() {
    const api = this.configService.getEndpointFor(`merchant-charge-and-fee/group/list`);
    return this.http.get(api);
  }
  getGroupListDrowpDown2() {
    const api = this.configService.getEndpointFor(`charge-and-fee/group/list`);
    return this.http.get(api);
  }

  getUserTypeDropDown() {
    const api = this.configService.getEndpointFor(`merchant-charge-and-fee/user-type/list`);
    return this.http.get(api);
  }
  
}
