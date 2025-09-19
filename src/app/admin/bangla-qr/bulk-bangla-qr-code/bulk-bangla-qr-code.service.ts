import { Injectable } from '@angular/core';
import { HttpClient } from "@angular/common/http";
import {ApplicationConfigService} from "../../../core/config/application-config.service";
import {CommonService} from "../../../shared/services/common.service";
import {TempRequestService} from "../../../core/services/temp-request.service";
import {ActionTypeEnum} from "../../../shared/Entity/action-type.enum";
import {FeatureCodeEnum} from "../../../shared/Entity/feature-code.enum";
import {BulkList} from "./bulk-bangla-qr-code.model";
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BulkBanglaQrCodeService {
  protected requestUrl: any;
  private url = 'financial-institute';
  constructor(
    private http: HttpClient,
    private configService: ApplicationConfigService,
    private commonService: CommonService,
    protected tempRequestService: TempRequestService
  ) {
    this.requestUrl = this.configService.getRequestUrlFor('util');
  }

  getLinkedBankList(query: any) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(
      'transfer-money/admin/linked/bank'
    );
    return this.http.get(`${api}?${queryStr}`);
  }
  exportLinkedBankList(query: any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    const api = this.configService.getEndpointFor(
      'transfer-money/admin/linked/bank/pdf'
    );
    return this.http.get(`${api}?${options}`, { responseType: 'arraybuffer' });
  }

  getBankList(query: any) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/bank`);
    return this.http.get(`${api}?${queryStr}`);
  }

  createQr(data: any[], displayData: any, remarksDetails: any) {
    console.log('inside bulk qr service dataList: ', data);
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/save-option`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CREATE_BULK_BANGLA_QR,
      remarks: 'Create_Bulk_Bangla_QR',
    };
    return this.tempRequestService.makeRequest(payload);
    /* const api = this.configService.getEndpointFor(`${this.url}/bank/upload-bank-branch`);
    return this.http.post(api, data);*/
  }

  getBankDetails(code: string) {
    const api = this.configService.getEndpointFor(`${this.url}/bank/${code}`);
    return this.http.get(api);
  }

  getBranchDetails(bankCode: string, branchCode: string) {
    const api = this.configService.getEndpointFor(
      `${this.url}/branch/${bankCode}/${branchCode}`
    );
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
    const api = this.configService.getEndpointFor(
      `${this.url}/bank/${bankInfo.instituteCode}`
    );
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
    const api = this.configService.getEndpointFor(
      `${this.url}/branch/${data.instituteCode}/${data.branchCode}`
    );
    return this.http.put(api, data, { observe: 'response' });
  }

  exportBulkBanglaQRCode() {
    const api = this.configService.getEndpointFor(
      `user/bangla-qr/bulk/demo/export`
    );
    return this.http.get(`${api}`, {
      responseType: 'arraybuffer',
    });
  }

  bulkUpload(payload: FormData): Observable<any> {
    const api = this.configService.getEndpointFor(
      `user/bangla-qr/bulk/generate/excel`
    );
    return this.http.post<any>(api, payload);
  }
  singleQRCode(payload: any): Observable<any> {
    const api = this.configService.getEndpointFor(
      `user/bangla-qr/single/generate`
    );
    return this.http.post<any>(api, payload);
  }
}
