import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root'
})
export class BankManagementService {

  private url = "financial-institute";
  constructor(
    private http: HttpClient,
    private configService: ApplicationConfigService,
    private commonService: CommonService,
    protected tempRequestService: TempRequestService,
  ) { }

  getLinkedBankList(query: any) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor('transfer-money/admin/linked/bank');
    return this.http.get(`${api}?${queryStr}`);
  }
  exportLinkedBankList(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const api = this.configService.getEndpointFor('transfer-money/admin/linked/bank/pdf');
    return this.http.get(`${api}?${options}`, { responseType: 'arraybuffer' });
  }

  getBankList(query: any) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/bank`);
    return this.http.get(`${api}?${queryStr}`);
  }

  addBank(data: FormData) {
    // const payload = {
    //   data,
    //   url: '/api/v1/admin/financial-institute/bank/upload-bank-branch',
    //   actionType: ActionTypeEnum.POST,
    //   featureCode: FeatureCodeEnum.ADD_BANK_BRANCH,
    //   remarks: 'ADD_BANK_BRANCH'
    // }
    // return this.tempRequestService.makeRequest(payload);
    const api = this.configService.getEndpointFor(`${this.url}/bank/upload-bank-branch`);
    return this.http.post(api, data);
  }

  getBankDetails(code: string) {
    const api = this.configService.getEndpointFor(`${this.url}/bank/${code}`);
    return this.http.get(api);
  }

  getBranchDetails(bankCode: string, branchCode: string) {
    const api = this.configService.getEndpointFor(`${this.url}/branch/${bankCode}/${branchCode}`);
    return this.http.get(api);
  }

  getBranchList(query: any, bankCode: string) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/branch`);
    return this.http.get(`${api}?${queryStr}`);
  }

  editBankInfo(bankInfo: any) {
    // const payload = {
    //   data: bankInfo,
    //   url: `/api/v1/admin/financial-institute/bank/${bankInfo.instituteCode}`,
    //   actionType: ActionTypeEnum.PUT,
    //   featureCode: FeatureCodeEnum.EDIT_BANK_INFO,
    //   remarks: 'EDIT_BANK_INFO'
    // }
    // return this.tempRequestService.makeRequest(payload);
    const api = this.configService.getEndpointFor(`${this.url}/bank/${bankInfo.instituteCode}`);
    return this.http.put(api, bankInfo, { observe: 'response' });
  }

  editBranchInfo(data: any) {
    // const payload = {
    //   data,
    //   url: `/api/v1/admin/financial-institute/bank/${data.instituteCode}/${data.branchCode}`,
    //   actionType: ActionTypeEnum.PUT,
    //   featureCode: FeatureCodeEnum.EDIT_BRANCH_INFO,
    //   remarks: 'EDIT_BRANCH_INFO'
    // }
    // return this.tempRequestService.makeRequest(payload);
    const api = this.configService.getEndpointFor(`${this.url}/branch/${data.instituteCode}/${data.branchCode}`);
    return this.http.put(api, data, { observe: 'response' });
  }
}
