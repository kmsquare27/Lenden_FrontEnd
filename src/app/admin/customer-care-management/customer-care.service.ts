import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

@Injectable({
  providedIn: 'root',
})
export class CustomerCareService {
  protected resourceUrl = 'admin/customer-care';
  private cachedBalanceData: Map<string, any> = new Map();
  private cachedUserListData: Map<string, any> = new Map();
  private lastUserListQuery: any = null;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    private configService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {}


  getUserList(queryParams: any, useCache: boolean = true): Observable<any> {
    const queryKey = this.generateQueryKey(queryParams);

    // Check if data is already cached and cache should be used
    if (useCache && this.cachedUserListData.has(queryKey)) {
      return of(this.cachedUserListData.get(queryKey));
    }

    // Fetch from API
    const url = this.configService.getEndpointFor(`${this.resourceUrl}/user-list/all`);
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const fullUrl = params ? `${url}?${params}` : url;

    return this.http.get(fullUrl).pipe(
      tap((response: any) => {
        // Only cache if response has data AND there are search criteria
        const hasSearchCriteria = this.hasQuerySearchCriteria(queryParams);
        if (response && response.responseCode === 'S100000' &&
            response.data && response.data.data && response.data.data.length > 0 &&
            hasSearchCriteria) {
          this.cachedUserListData.set(queryKey, response);
          this.lastUserListQuery = { ...queryParams };
        }
      })
    );
  }

  getUserDetails(userIdentity: string | number): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/user/details/${userIdentity}`
    );
    return this.http.get(url);
  }

  getUserBalance(userIdentity: string | number): Observable<any> {
    const key = userIdentity.toString();

    // Check if data is already cached
    if (this.cachedBalanceData.has(key)) {
      return of(this.cachedBalanceData.get(key));
    }

    // Fetch from API and cache the result
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/wallet/balance/${userIdentity}`
    );
    return this.http.get(url).pipe(
      tap((response: any) => {
        if (response && response.responseCode === 'S100000') {
          this.cachedBalanceData.set(key, response);
        }
      })
    );
  }

  clearBalanceCache(userIdentity?: string | number): void {
    if (userIdentity) {
      this.cachedBalanceData.delete(userIdentity.toString());
    } else {
      this.cachedBalanceData.clear();
    }
  }

  private generateQueryKey(queryParams: any): string {
    if (!queryParams) return 'default';

    // Create a consistent key from query parameters
    const sortedParams = Object.keys(queryParams)
      .sort()
      .reduce((result: any, key: string) => {
        if (queryParams[key] !== null && queryParams[key] !== undefined && queryParams[key] !== '') {
          result[key] = queryParams[key];
        }
        return result;
      }, {});

    return JSON.stringify(sortedParams);
  }

  private hasQuerySearchCriteria(queryParams: any): boolean {
    if (!queryParams) return false;

    const nonFilterKeys = ['pageNumber', 'pageSize', 'sortBy', 'sortOrder'];

    return Object.entries(queryParams)
      .filter(([key, value]) => !nonFilterKeys.includes(key))
      .some(([key, value]) => {
        if (value === null || value === undefined || value === '') {
          return false;
        }
        // Check if userIdentity (phone number) has value
        if (key === 'userIdentity' && value && value.toString().trim().length > 0) {
          return true;
        }
        // Check other filter criteria
        return value !== null && value !== undefined && value !== '';
      });
  }

  clearUserListCache(): void {
    this.cachedUserListData.clear();
    this.lastUserListQuery = null;
  }

  hasUserListCache(): boolean {
    return this.cachedUserListData.size > 0;
  }

  getLastUserListQuery(): any {
    return this.lastUserListQuery;
  }

  getKycInfo(userIdentity: string | number): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/kyc-info/${userIdentity}`
    );
    return this.http.get(url);
  }

  getKycDetailsInfoById(verificationId: string): Observable<any> {
    const url = this.configService.getEndpointFor(
      `red-e-kyc-server/kyc-record/details?verificationId=${verificationId}`
    );
    return this.http.get(url);
  }

  getDeviceDetails(userIdentity: string | number, queryParams?: any): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/device/details/${userIdentity}`
    );
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl);
  }

  getTransactionHistory(
    userIdentity: string | number,
    queryParams?: any
  ): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/transaction/history/${userIdentity}`
    );
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl);
  }

  getProfileLimits(userIdentity: string | number): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/profile/limits/${userIdentity}`
    );
    return this.http.get(url);
  }

  resetUserPin(userIdentity: string): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/user/pin/reset`
    );
    const payload = { userIdentity };
    return this.http.post(url, payload);
  }

  getPinResetHistory(queryParams?: any): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/user/pin/reset/history`
    );
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl);
  }

  getComplains(queryParams?: any): Observable<any> {
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/complains/list`
    );
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl);
  }

  getUnblockList(userIdentity: string | number, queryParams?: any): Observable<any> {
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/unblock/pin/${userIdentity}`
    );
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl);
  }

  blacklistDevice(userIdentity: string | number, payload: any): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/blacklist-device/${userIdentity}`
    );
    return this.http.post(url, payload);
  }

  // Add methods for complain management
  getServiceCategories(): Observable<any> {
    const url = this.configService.getEndpointFor(
      'charge-and-fee/transaction-config/transaction-feature-list'
    );
    return this.http.get(url);
  }

  getProblemCategories(): Observable<any> {
    const url = this.configService.getEndpointFor(
      'user/complains/category'
    );
    return this.http.get(url);
  }

  createComplaint(formData: FormData): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/complains/create`
    );
    return this.http.post(url, formData);
  }

  getOperatorActivities(userIdentity: string | number, queryParams?: any): Observable<any> {
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const url = this.configService.getEndpointFor(
      `admin/operator-audit/logs/resource/${userIdentity}`
    );
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl);
  }

  updateAccountStatus(userIdentity: string | number, payload: any): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/update/account-status/${userIdentity}`
    );
    return this.http.post(url, payload);
  }

  getAccountStatusHistory(queryParams?: any): Observable<any> {
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/account-status-history`
    );
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl);
  }

  blockAccount(userIdentity: string | number, payload: any): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/block/account/${userIdentity}`
    );
    return this.http.put(url, payload);
  }

  unblockAccount(userIdentity: string | number, payload: any): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/unblock/account/${userIdentity}`
    );
    return this.http.put(url, payload);
  }

  getAuditLogHistory(userIdentity: string | number, queryParams?: any): Observable<any> {
    const params = {
      ...queryParams,
      userIdentity: userIdentity
    };
    const queryString = this.commonService.toQueryString(params);
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/user/audit-log`
    );
    const fullUrl = queryString ? `${url}?${queryString}` : url;
    return this.http.get(fullUrl);
  }

  /**
   * Update user account status (suspend/activate) using temp request service
   * @param userIdentity - User identity to update
   * @param data - Status update data payload
   * @param displayData - Display data for approval
   * @param remarksDetails - Remarks for the action
   * @returns Observable with status update response
   */
  updateUserAccountStatus(
    userIdentity: string | number,
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/${this.resourceUrl}/update/account-status/${userIdentity}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.UPDATE_USER_ACCOUNT_STATUS,
      remarks: 'Update request of user account status from customer care management.',
    };
    return this.tempRequestService.makeRequest(payload);
  }

  /**
   * Block user account using temp request service
   * @param userIdentity - User identity to block
   * @param data - Block data payload
   * @param displayData - Display data for approval
   * @param remarksDetails - Remarks for the action
   * @returns Observable with block response
   */
  blockUser(
    userIdentity: string | number,
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/${this.resourceUrl}/block/account/${userIdentity}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.WALLET_BLOCK_UPDATE,
      remarks: FeatureCodeEnum.WALLET_BLOCK_UPDATE,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  /**
   * Unblock user account using temp request service
   * @param userIdentity - User identity to unblock
   * @param data - Unblock data payload
   * @param displayData - Display data for approval
   * @param remarksDetails - Remarks for the action
   * @returns Observable with unblock response
   */
  unblockUser(
    userIdentity: string | number,
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/${this.resourceUrl}/unblock/account/${userIdentity}`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.WALLET_BLOCK_UPDATE,
      remarks: FeatureCodeEnum.WALLET_BLOCK_UPDATE,
    };
    return this.tempRequestService.makeRequest(payload);
  }

}
