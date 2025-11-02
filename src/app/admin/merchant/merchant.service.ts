import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { BASE_URL, UserType } from 'src/app/shared/common/common.constant';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IMerchantApiResponse,
  IMerchantRegistered,
} from './merchant-registered/merchant-registered.model';
import { IMerchantRequest } from './merchant-request/merchant-request.model';
import * as moment from 'moment';
// export type PartialUpdateRole = Partial<IRole> & Pick<IRole, 'id'>;

export type EntityResponseTypeRequest = HttpResponse<IMerchantRequest>;
export type EntityArrayResponseTypeRequest = HttpResponse<IMerchantRequest[]>;
export type EntityResponseTypeRegistered = HttpResponse<IMerchantRegistered>;
export type EntityArrayResponseTypeRegistered = HttpResponse<
  IMerchantRegistered[]
>;

@Injectable({ providedIn: 'root' })
export class MerchantService {
  protected resourceUrl = 'assets/demo/data/merchant.json';
  protected requestUrl: any;
  protected resourceUrl2: any;
  protected resourceUrlOnboard: any;
  protected userBankUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('user/kyc-list');
    this.requestUrl =
      this.applicationConfigService.getRequestUrlFor('merchant');
    this.resourceUrl2 =
      this.applicationConfigService.getEndpointFor('customer');
    this.resourceUrlOnboard =
      this.applicationConfigService.getEndpointFor('user/onboard');

    this.userBankUrl = this.applicationConfigService.getEndpointFor(
      'user/details/account/bank'
    );
  }

  findMerchantRequest(
    userIdentity: string
  ): Observable<EntityResponseTypeRequest> {
    return this.http.get<IMerchantRequest>(
      `${this.resourceUrl}/request/${userIdentity}`,
      { observe: 'response' }
    );
  }

  findFileName(): Observable<EntityResponseTypeRequest> {
    return this.http.get<IMerchantRequest>(
      `${this.resourceUrl}/documents/type`,
      { observe: 'response' }
    );
  }

  getUserBank(userIdentity: string): Observable<any> {
    const fullUrl = `${this.userBankUrl}/${encodeURIComponent(userIdentity)}`;
    return this.http.get<any>(fullUrl);
  }

  merchantReqQuery(req?: any): Observable<any[]> {
    const options: any = this.commonService.toQueryString(req);
    return this.http.get<IMerchantRequest[]>(
      `${this.resourceUrl}/all/request?${options}`
    );
  }

  checkMerchantRequestStatus(payload: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/request/check`, payload, {
      observe: 'response',
    });
  }
  makeMerchantRequestStatus(payload: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/request/make`, payload, {
      observe: 'response',
    });
  }

  getAccountStatusOptions(): Observable<any[]> {
    // const url = this.applicationConfigService.getEndpointFor('customer/settings/customer/status'); // Update with your API endpoint
    const url = `${this.resourceUrl2}/settings/customer/status`;
    return this.http.get<any[]>(url).pipe(
      map((response: any) => response.data),
      catchError((error: any) => {
        return [];
      })
    );
  }

  findMerchantRegistered(
    userIdentity: string
  ): Observable<EntityResponseTypeRegistered> {
    return this.http.get<IMerchantRegistered>(
      `${this.resourceUrl}/registered/details/${userIdentity}`,
      { observe: 'response' }
    );
  }

  merchantRegQuery(req?: any): Observable<IMerchantApiResponse> {
    const options: any = this.commonService.toQueryString(req);
    return this.http.get<IMerchantApiResponse>(
      `${this.resourceUrl}/all?userType=2&${options}`
    );
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.get(`${this.resourceUrl}/delete/${id}`, {
      observe: 'response',
    });
  }

  addFile(payload: any) {
    return this.http.post(`${this.resourceUrl}/request/make`, payload);
  }

  addFiles(payload: any) {
    return this.http.post(
      `${this.resourceUrl}/request/make/document/upload`,
      payload
    );
  }
  addFiles2(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/request/make/document/upload`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_MERCHANT_DOCUMENTS,
      remarks: FeatureCodeEnum.ADD_MERCHANT_DOCUMENTS,
    };
    return this.tempRequestService.makeRequest(payload);
    // return this.http.put<any>(
    //   `${this.resourceUrl}/registered/edit/${userIdentity}`,
    //   payload,
    //   { observe: 'response' }
    // );
  }

  uploadDocument(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/request/make/document/upload`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_MERCHANT_DOCUMENTS,
      remarks: FeatureCodeEnum.ADD_MERCHANT_DOCUMENTS,
    };
    return this.tempRequestService.makeRequest(payload);
    // return this.http.put<any>(
    //   `${this.resourceUrl}/registered/edit/${userIdentity}`,
    //   payload,
    //   { observe: 'response' }
    // );
  }

  editRegisteredMerchant(
    data: any,
    userIdentity: string,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/registered/edit/${userIdentity}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_REGISTERED_MERCHANT,
      remarks: FeatureCodeEnum.EDIT_REGISTERED_MERCHANT,
    };
    return this.tempRequestService.makeRequest(payload);
    // return this.http.put<any>(
    //   `${this.resourceUrl}/registered/edit/${userIdentity}`,
    //   payload,
    //   { observe: 'response' }
    // );
  }

  editBusinessInformation(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/admin/onboarding/details/update`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_REGISTERED_MERCHANT,
      remarks: FeatureCodeEnum.EDIT_REGISTERED_MERCHANT,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  generateFormPDF(userIdentity: string) {
    return this.http.get(`${this.resourceUrl}/list/statement/${userIdentity}`, {
      responseType: 'arraybuffer',
    });
  }

  sendOtp(userIdentity: any): Observable<any> {
    return this.http.get<any>(
      `${this.resourceUrl}/forgot/password/send-otp/${userIdentity}`,
      { observe: 'response' }
    );
  }

  verifyOtp(body: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/forgot/password/verify-otp`,
      body,
      { observe: 'response' }
    );
  }

  generateTempPassword(body: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/forgot/password/create/temp/password`,
      body,
      { observe: 'response' }
    );
  }

  queryFeedback(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any>(`${this.resourceUrl}/feedback/list?${options}`, {
      observe: 'response',
    });
  }

  businessTypeList(): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      'merchant/business-type/parent-types'
    );
    return this.http.get<any>(`${api}`, { observe: 'response' });
  }

  businessSubTypeList(code: any): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      `merchant/business-type/sub-type/${code}`
    );
    return this.http.get<any>(`${api}`, { observe: 'response' });
  }

  merchantQRDownload(merchantIdentity: any): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      `merchant/qr-code/${merchantIdentity}`
    );
    return this.http.get<any>(`${api}`, { observe: 'response' });
  }

  createMerchantBankAC(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/bank/create`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_MERCHANT_BANK_ACCOUNT,
      remarks: FeatureCodeEnum.ADD_MERCHANT_BANK_ACCOUNT,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getMerchantBasicDetails() {
    return this.http.get(
      `${this.applicationConfigService.getEndpointFor(
        'user/list/details/basic?userType=' + UserType.MERCHANT
      )}`,
      {
        observe: 'response',
      }
    );
  }

  getMerchantHeadOffice(): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      'user/merchant-head-office',
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  getMerchantHeadBranchOffice(): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      'user/merchant-head-branch-office',
      '/api/',
      'v1/'
    );
    return this.http.get(api);
  }

  editMerchantBankAC(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/bank/edit`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_MERCHANT_BANK_ACCOUNT,
      remarks: FeatureCodeEnum.EDIT_MERCHANT_BANK_ACCOUNT,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  getMerchantBankAccountList(userIdentity: any) {
    return this.http.get<IMerchantRegistered>(
      `${this.resourceUrl}/bank/list/${userIdentity}`,
      { observe: 'response' }
    );
  }

  getMerchantBankAccountDetails(id: number): Observable<HttpResponse<{}>> {
    return this.http.get(`${this.resourceUrl}/bank/${id}`, {
      observe: 'response',
    });
  }

  activityLog(query?: any): Observable<any> {
    const options: any = `${this.commonService.toQueryString(query)}`;
    return this.http.get<any>(
      `${this.resourceUrl}/activity-log/all?${options}`,
      { observe: 'response' }
    );
  }

  queryChecker(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.resourceUrl}/bank/pending-request/all?${options}`,
      { observe: 'response' }
    );
  }

  approveBankRequest(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/bank/approve/request`,
      payload,
      { observe: 'response' }
    );
  }
  onSubmit(data: any): Observable<any> {
    return this.http.post<any>(this.resourceUrlOnboard, data);
  }
  exportMerchantOnboardingTemplate() {
    return this.http.get(
      `${this.resourceUrlOnboard}/bulk/demo/export?userType=${UserType.MERCHANT}`,
      { responseType: 'arraybuffer' }
    );
  }

  bulkMerchantOnboarding(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrlOnboard}/bulk?userType=${UserType.MERCHANT}`,
      payload
    );
  }

  downloadBulkResult(url: string, token: string): Observable<any> {
    const baseUrl = BASE_URL;
    const fullUrl = baseUrl + url;
    return this.http.get(fullUrl, {
      responseType: 'arraybuffer',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  updateMerchant(data: any, originalData: any): Observable<any> {
    const walletNo = originalData.phoneNo || '';
    const nid = originalData.ekycData?.nid || '';
    const fullName = originalData.ekycData?.fullName || '';
    const dob = originalData.ekycData?.dob
      ? moment(originalData.ekycData.dob).format('YYYY-MM-DD')
      : '';

    const getChangedFieldsDescription = (changedData: any): string => {
      const changes: string[] = [];

      const traverse = (obj: any, path: string[] = []) => {
        Object.keys(obj).forEach((key) => {
          const currentPath = [...path, key];
          const value = obj[key];
          if (
            typeof value === 'object' &&
            value !== null &&
            !Array.isArray(value)
          ) {
            traverse(value, currentPath);
          } else {
            const originalValue = currentPath.reduce(
              (acc, part) => acc?.[part],
              originalData
            );

            const fieldName = key
              .replace(/([A-Z])/g, ' $1')
              .replace(/^./, (str) => str.toUpperCase());
            changes.push(
              `${fieldName}: ${value} (Previous: ${originalValue ?? ' '})`
            );
          }
        });
      };

      if (changedData) traverse(changedData);
      return changes.join(', ');
    };

    const changedFields = getChangedFieldsDescription(data);
    const displayDataObj = {
      walletNo,
      nid,
      fullName,
      dob,
      ...(changedFields && { changes: changedFields }),
    };
    const displayData = JSON.stringify(displayDataObj);
    const payload = {
      data,
      displayData,
      remarksDetails: 'Customer information updated',
      url: `/api/v1/user/${walletNo}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.UPDATE_MERCHANT,
      remarks: FeatureCodeEnum.UPDATE_MERCHANT,
    };

    return this.tempRequestService.makeRequest(payload);
  }
  getPaymentGatewayList(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any>(
      `${this.applicationConfigService.getEndpointFor(
        'user/pgw-merchant'
      )}?${options}`,
      {
        observe: 'response',
      }
    );
  }
  getMerchantDetailsByWalletNo(walletNo: string): Observable<any> {
    return this.http.get<any>(
      `${this.applicationConfigService.getEndpointFor(
        'user/pgw-merchant'
      )}/${walletNo}`,
      {
        observe: 'response',
      }
    );
  }

  pgwOnboard(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/pgw-merchant`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_PGW_MERCHANT,
      remarks: FeatureCodeEnum.ADD_PGW_MERCHANT,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  editPgwOnboard(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/pgw-merchant`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_PGW_MERCHANT,
      remarks: FeatureCodeEnum.EDIT_PGW_MERCHANT,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  pgwMerchantChangePassword(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/pgw-merchant/change-password`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.CHANGE_PGW_MERCHANT_PASSWORD,
      remarks: FeatureCodeEnum.CHANGE_PGW_MERCHANT_PASSWORD,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  pgwApproveRequest(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/pgw-merchant/approval`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.APPROVE_PGW_MERCHANT,
      remarks: FeatureCodeEnum.APPROVE_PGW_MERCHANT,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  getMerchantList(): Observable<any> {
    return this.http.get<any>(
      `${this.applicationConfigService.getEndpointFor(
        'user/list/details/basic?userType=' + UserType.MERCHANT
      )}`,
      {
        observe: 'response',
      }
    );
  }
}
