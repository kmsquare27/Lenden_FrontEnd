import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { Observable } from 'rxjs';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

@Injectable({
  providedIn: 'root'
})
export class MerchantBulkRegistrationService {

  private url = "admin/bulk/merchant";
  constructor(
    private http: HttpClient,
    private configService: ApplicationConfigService,
    private commonService: CommonService,
    protected tempRequestService: TempRequestService,
  ) { }

  addMerchant(data: FormData) {
    const api = this.configService.getEndpointFor(`${this.url}/upload/file`);
    return this.http.post(api, data);
  }

  getMerchantBatchFileDetails(query?: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/maker/view/batch/file`);
    return this.http.get(`${api}?${options}`);
  }

  getSingleMerchantBatchFileDetails(batchId: any, fileName: string | any) {
    const api = this.configService.getEndpointFor(`${this.url}/maker/view/file/${fileName}/batch/${batchId}`);
    return this.http.get(api);
  }

  makeRequest(batchId: any, fileName: any, isActive: any, remarks?: any) {
    const api = this.configService.getEndpointFor(`${this.url}/make/request`);
    const payload = {
      fileName,
      batchId,
      remarks,
      isActive
    }
    return this.http.post<any>(api, payload, { observe: 'response' });
  }

  getCheckerViewMerchantBatchFileDetails(query?: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/checker/view/batch/file`);
    return this.http.get(`${api}?${options}`);
  }

  getCheckerViewSingleMerchantBatchFileDetails(batchId: any, fileName: string | any) {
    const api = this.configService.getEndpointFor(`${this.url}/checker/view/file/${fileName}/batch/${batchId}`);
    return this.http.get(api);
  }

  getApprovedMerchantBatchFileDetails(query?: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/checker/view/batch/file/approved/status`);
    return this.http.get(`${api}?${options}`);
  }

  getApprovedSingleMerchantBatchFileDetails(batchId: any, fileName: string | any) {
    const api = this.configService.getEndpointFor(`${this.url}/checker/view/file/${fileName}/batch/${batchId}/approved/status`);
    return this.http.get(api);
  }

  getRejectedMerchantBatchFileDetails(query?: any) {
    const options: any = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/checker/view/batch/file/reject/status`);
    return this.http.get(`${api}?${options}`);
  }

  getRejectedSingleMerchantBatchFileDetails(batchId: any, fileName: string | any) {
    const api = this.configService.getEndpointFor(`${this.url}/checker/view/file/${fileName}/batch/${batchId}/reject/status`);
    return this.http.get(api);
  }

  checkRequest(batchId: any, fileName: any, isActive: any, remarks?: any) {
    const api = this.configService.getEndpointFor(`${this.url}/check/request`);
    const payload = {
      fileName,
      batchId,
      remarks,
      isActive
    }
    return this.http.post<any>(api, payload, { observe: 'response' });
  }

  uploadDocument(data: any, displayData: any, remarksDetails: any): Observable<any> {
  //   const payload = {
  //     data,
  //     displayData,
  //     remarksDetails,
  //     url: this.configService.getEndpointFor(`${this.url}/upload/document`),
  //     actionType: ActionTypeEnum.POST,
  //     featureCode: FeatureCodeEnum.ADD_BULK_MERCHANT_DOCUMENTS,
  //     remarks: FeatureCodeEnum.ADD_BULK_MERCHANT_DOCUMENTS
  //   }
  //   return this.tempRequestService.makeRequest(payload);
  // }
  const url = this.configService.getEndpointFor(`${this.url}/upload/document`);
  return this.http.post(url, data);
  }

  findFileName() {
    const url = this.configService.getEndpointFor('merchant');
    return this.http.get(`${url}/documents/type`, { observe: 'response' });
  }

  getMerchantBulkDetails(batchId: any) {
    const api = this.configService.getEndpointFor(`${this.url}/details/${batchId}`);
    return this.http.get(api);
  }

  editRequest(data: FormData) {
    const api = this.configService.getEndpointFor(`${this.url}/update/details`);
    return this.http.post(api, data);
  }

}
