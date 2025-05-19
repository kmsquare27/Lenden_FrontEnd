import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { isPresent } from 'src/app/core/util/operator';
import { BASE_URL, UserType } from 'src/app/shared/common/common.constant';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICustomer } from './customer.model';
import * as moment from 'moment';

export type PartialUpdateCustomer = Partial<ICustomer> & Pick<ICustomer, 'id'>;

export type EntityResponseType = HttpResponse<ICustomer>;
export type EntityArrayResponseType = HttpResponse<ICustomer[]>;

@Injectable({
  providedIn: 'root',
})
export class CustomerService {
  protected resourceUrl = 'assets/demo/data/customer.json';
  requestUrl: string;
  protected resourceUrlOnboard: string;

  customerOnboardUrl =
    this.applicationConfigService.getEndpointFor('user/onboard');

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('user');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('user');
    this.resourceUrlOnboard =
      this.applicationConfigService.getEndpointFor('user/onboard');
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const url = this.applicationConfigService.getRequestUrlFor(
      'customer-auth/admin/signup/customer'
    );
    const payload = {
      data,
      displayData,
      remarksDetails,
      url,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_CUSTOMER,
      remarks: FeatureCodeEnum.ADD_CUSTOMER,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  update(customer: ICustomer): Observable<EntityResponseType> {
    return this.http.put<ICustomer>(
      `${this.resourceUrl}/${this.getCustomerIdentifier(customer)}`,
      customer,
      { observe: 'response' }
    );
  }

  updateStatus(
    data: any,
    id: any,
    displayData?: any,
    remarksDetails?: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/settings/update/status/${id}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.UPDATE_CUSTOMER_STATUS,
      remarks: FeatureCodeEnum.UPDATE_CUSTOMER_STATUS,
    };
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<ICustomer>(
    //   `${this.resourceUrl}/settings/update/status/${id}`,
    //   data,
    //   { observe: 'response' }
    // );
  }

  updateUnscrsStatus(identity: any, payload: any): Observable<any> {
    const options: any = this.commonService.toQueryString(payload);
    return this.http.post<any>(
      `${this.resourceUrl}/unscr/update-status/${identity}?${options}`,
      { observe: 'response' }
    );
  }

  updateDeviceBlacklistStatus(identity: any, payload: any): Observable<any> {
    const options: any = this.commonService.toQueryString(payload);
    return this.http.post<any>(
      `${this.resourceUrl}/blacklist-device/${identity}?${options}`,
      { observe: 'response' }
    );
  }

  checkEligibilityAndUpdateStatus(userId: any) {
    const url = `${this.resourceUrl}/settings/reactivation/eligibility/check/user/${userId}`;
    // return this.http.get<any[]>(url).pipe(
    //   map((response: any) => response.data),
    //   catchError((error: any) => {
    //     console.error('API Error:', error);
    //     return [];
    //   })
    // );
    return this.http.get<ICustomer[]>(`${url}`);
  }

  getAccountStatusOptions(): Observable<any[]> {
    // const url = this.applicationConfigService.getEndpointFor('customer/settings/customer/status'); // Update with your API endpoint
    const url = `${this.resourceUrl}/settings/user/status`;
    return this.http.get<any[]>(url).pipe(
      map((response: any) => response.data),
      catchError((error: any) => {
        console.error('API Error:', error);
        return [];
      })
    );
  }
  updateGroup(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/group-update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CHANGE_CUSTOMER_GROUP,
      remarks: FeatureCodeEnum.CHANGE_CUSTOMER_GROUP,
    };
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<ICustomer>(
    //   `${this.resourceUrl}/group-update`,
    //   payload,
    //   { observe: 'response' }
    // );
  }

  partialUpdate(
    customer: PartialUpdateCustomer
  ): Observable<EntityResponseType> {
    return this.http.patch<ICustomer>(
      `${this.resourceUrl}/${this.getCustomerIdentifier(customer)}`,
      customer,
      { observe: 'response' }
    );
  }

  find(id?: number): Observable<EntityResponseType> {
    return this.http.get<any>(`${this.resourceUrl}/${id}`);
  }

  query(query?: any): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<ICustomer[]>(`${this.resourceUrl}?${options}`);
  }

  delete(id: number): Observable<HttpResponse<{}>> {
    return this.http.delete(`${this.resourceUrl}/${id}`, {
      observe: 'response',
    });
  }

  getCustomerIdentifier(customer: Pick<ICustomer, 'id'>): number {
    return customer.id;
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

  customerInfoForPinReset(
    userIdentity: any,
    sessionId: string
  ): Observable<any> {
    return this.http.get<any>(
      `${this.resourceUrl}/forgot/password/${userIdentity}/${sessionId}/information/all`,
      { observe: 'response' }
    );
  }

  generateTempPassword(body: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/forgot/password/generate/temporary/password`,
      body,
      { observe: 'response' }
    );
  }

  compareCustomer(
    o1: Pick<ICustomer, 'id'> | null,
    o2: Pick<ICustomer, 'id'> | null
  ): boolean {
    return o1 && o2
      ? this.getCustomerIdentifier(o1) === this.getCustomerIdentifier(o2)
      : o1 === o2;
  }

  addCustomerToCollectionIfMissing<Type extends Pick<ICustomer, 'id'>>(
    transactionFeatureCollection: Type[],
    ...transactionFeaturesToCheck: (Type | null | undefined)[]
  ): Type[] {
    const transactionFeatures: Type[] =
      transactionFeaturesToCheck.filter(isPresent);
    if (transactionFeatures.length > 0) {
      const transactionFeatureCollectionIdentifiers =
        transactionFeatureCollection.map(
          (transactionFeatureItem) =>
            this.getCustomerIdentifier(transactionFeatureItem)!
        );
      const transactionFeaturesToAdd = transactionFeatures.filter(
        (transactionFeatureItem) => {
          const transactionFeatureIdentifier = this.getCustomerIdentifier(
            transactionFeatureItem
          );
          if (
            transactionFeatureCollectionIdentifiers.includes(
              transactionFeatureIdentifier
            )
          ) {
            return false;
          }
          transactionFeatureCollectionIdentifiers.push(
            transactionFeatureIdentifier
          );
          return true;
        }
      );
      return [...transactionFeaturesToAdd, ...transactionFeatureCollection];
    }
    return transactionFeatureCollection;
  }

  getCustomerCodeDropDown() {
    return this.http.get(this.resourceUrl);
  }

  queryFeedback(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any>(`${this.resourceUrl}/feedback/list?${options}`, {
      observe: 'response',
    });
  }

  activityLog(query?: any): Observable<any> {
    const options: any = `${this.commonService.toQueryString(query)}`;
    return this.http.get<any>(
      `${this.resourceUrl}/activity-log/search?${options}`,
      { observe: 'response' }
    );
  }

  /*Customer Onboard*/

  onboardSendOTP(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/onboard/send-otp`,
      payload,
      { observe: 'response' }
    );
  }

  onboardVerifyOTP(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/onboard/verify-otp`,
      payload,
      { observe: 'response' }
    );
  }

  onboardVerifyeKYC(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/onboard/verify-ekyc`,
      payload,
      { observe: 'response' }
    );
  }

  onboardConfirm(payload: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/onboard/proceed`, payload, {
      observe: 'response',
    });
  }

  generateFormPDF(userIdentity: string) {
    return this.http.get(
      `${this.resourceUrl}/ekyc/ekyc-details/download/${userIdentity}`,
      { responseType: 'arraybuffer' }
    );
  }
  onSubmit(data: any): Observable<any> {
    return this.http.post<any>(this.resourceUrlOnboard, data);
  }
  updateWalletLockStatus(
    userIdentity: string,
    isWalletLock: boolean
  ): Observable<any> {
    const payload = {
      data: {},
      remarksDetails: isWalletLock ? 'Lock request' : 'Unblock request',
      url: `/api/v1/user/settings/unblock/account/${userIdentity}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.WALLET_BLOCK_UPDATE,
      remarks: FeatureCodeEnum.WALLET_BLOCK_UPDATE,
    };

    return this.tempRequestService.makeRequest(payload);
  }
  exportCustomerOnboardingTemplate() {
    return this.http.get(
      `${this.resourceUrl}/onboard/bulk/demo/export?userType=${UserType.CUSTOMER}`,
      { responseType: 'arraybuffer' }
    );
  }

  bulkCustomerOnboarding(payload: any): Observable<any> {
    return this.http.post<any>(
      `${this.resourceUrl}/onboard/bulk?userType=${UserType.CUSTOMER}`,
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
  // In customer.service.ts

  updateCustomer(
    data: any,
    currentFormValues: any,
    originalData: any
  ): Observable<any> {
    // Prepare display data
    const walletNo = currentFormValues.walletNo || '';
    const nid = currentFormValues.nid || '';
    const fullName = currentFormValues.fullName || '';
    const dob = currentFormValues.dob
      ? moment(currentFormValues.dob).format('YYYY-MM-DD')
      : '';

    // Get changed fields for remarks
    const changesMade = this.getChangedFields(currentFormValues, originalData);
    const changesText =
      changesMade.length > 0
        ? `Changes made: ${changesMade.join(', ')}`
        : 'No changes detected';

    const displayData = `Wallet No: ${walletNo}, NID: ${nid}, Name: ${fullName}, DOB: ${dob}. ${changesText}`;

    const payload = {
      data,
      displayData,
      remarksDetails: changesText,
      url: `api/v1/customer-update`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.UPDATE_CUSTOMER,
      remarks: FeatureCodeEnum.UPDATE_CUSTOMER,
    };

    return this.tempRequestService.makeRequest(payload);
  }

  private getChangedFields(currentValues: any, originalValues: any): string[] {
    const changedFields: string[] = [];

    if (!originalValues) return changedFields;

    // Compare basic info fields
    const fieldsToCompare = [
      'phone',
      'walletNo',
      'fullName',
      'occupation',
      'gender',
      'nid',
      'email',
      'dob',
      'presentaddress',
      'presentPostalcode',
      'presentDistrict',
      'presentThana',
      'permanentaddress',
      'permanentPostalcode',
      'permanentDistrict',
      'permanentThana',
    ];

    fieldsToCompare.forEach((field) => {
      const currentValue = currentValues[field];
      let originalValue = originalValues[field];

      if (field === 'fullName' || field === 'nid' || field === 'dob') {
        originalValue = originalValues.ekycData?.[field];
      } else if (field === 'occupation' || field === 'gender') {
        originalValue = originalValues.basicInformation?.[field];
      }

      if (JSON.stringify(currentValue) !== JSON.stringify(originalValue)) {
        changedFields.push(field);
      }
    });

    return changedFields;
  }
}
