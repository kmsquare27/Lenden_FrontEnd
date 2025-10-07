import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root',
})
export class CustomerCareService {
  protected resourceUrl = 'admin/customer-care';
  private cachedBalanceData: Map<string, any> = new Map();

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    private configService: ApplicationConfigService
  ) {}


  getUserList(queryParams: any): Observable<any> {
    const url = this.configService.getEndpointFor(`${this.resourceUrl}/user-list/all`);
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl);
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

  getKycInfo(userIdentity: string | number): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/kyc-info/${userIdentity}`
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

}
