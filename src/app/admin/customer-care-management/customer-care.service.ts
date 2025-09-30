import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root'
})
export class CustomerCareService {

  protected resourceUrl = 'admin/customer-care';
  private cachedBalanceData: Map<string, any> = new Map();

  constructor(
      protected http: HttpClient,
      protected commonService: CommonService,
      private configService: ApplicationConfigService
    ) { }

  getUserList(queryParams?: any): Observable<any> {
    const mockUsers = [
      {
        id: '1',
        fullName: 'Arif Rahman',
        phoneNumber: '01823456789',
        businessName: 'Rahman Enterprise',
        nid: '456789123456',
        dob: new Date('1995-05-15'),
        userLevel: 'Approved',
        userType: 'Customer',
        requstedAt: new Date('2025-12-12')
      },
      {
        id: '2',
        fullName: 'Nusrat Jahan',
        phoneNumber: '01834567890',
        businessName: 'Jahan Trading',
        nid: '321654987012',
        dob: new Date('1997-11-22'),
        userLevel: 'Rejected',
        userType: 'Merchant',
        requstedAt: new Date('2025-12-12')
      },
      {
        id: '3',
        fullName: 'Tania Sultana',
        phoneNumber: '01845678901',
        businessName: 'Sultana Services',
        nid: '987654321098',
        dob: new Date('1996-08-03'),
        userLevel: 'Approved',
        userType: 'Agent',
        requstedAt: new Date('2025-12-12')
      }
    ];

    return of({
      status: 200,
      body: {
        content: mockUsers,
        totalElements: mockUsers.length,
        size: 10,
        number: 0
      }
    });
  }

  getUserDetails(userIdentity: string | number): Observable<any> {
    const url = this.configService.getEndpointFor(`${this.resourceUrl}/user/details/${userIdentity}`);
    return this.http.get(url);
  }

  getUserBalance(userIdentity: string | number): Observable<any> {
    const key = userIdentity.toString();

    // Check if data is already cached
    if (this.cachedBalanceData.has(key)) {
      return of(this.cachedBalanceData.get(key));
    }

    // Fetch from API and cache the result
    const url = this.configService.getEndpointFor(`${this.resourceUrl}/wallet/balance/${userIdentity}`);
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
    const url = this.configService.getEndpointFor(`${this.resourceUrl}/kyc-info/${userIdentity}`);
    return this.http.get(url, { observe: 'response' });
  }

  getDeviceDetails(userIdentity: string | number): Observable<any> {
    const url = this.configService.getEndpointFor(`${this.resourceUrl}/device/details/${userIdentity}`);
    return this.http.get(url);
  }

  getTransactionHistory(userIdentity: string | number, queryParams?: any): Observable<any> {
    const url = this.configService.getEndpointFor(`${this.resourceUrl}/transaction/history/${userIdentity}`);
    const params = queryParams ? this.commonService.toQueryString(queryParams) : '';
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl);
  }

  getProfileLimits(userIdentity: string | number): Observable<any> {
    const url = this.configService.getEndpointFor(`${this.resourceUrl}/profile/limits/${userIdentity}`);
    return this.http.get(url, { observe: 'response' });
  }
   resetUserPin(userIdentity: string): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/user/pin/reset`
    );
    const payload = { userIdentity };
    return this.http.post(url, payload, { observe: 'response' });
  }

  getPinResetHistory(queryParams?: any): Observable<any> {
    const url = this.configService.getEndpointFor(
      `${this.resourceUrl}/user/pin/reset/history`
    );
    const params = queryParams
      ? this.commonService.toQueryString(queryParams)
      : '';
    const fullUrl = params ? `${url}?${params}` : url;
    return this.http.get(fullUrl, { observe: 'response' });
  }
}
