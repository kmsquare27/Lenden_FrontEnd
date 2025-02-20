import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { KYC_STATUS_MAP, KycStatus } from '../../merchant.model';
import { UserType } from 'src/app/shared/common/common.constant';

@Injectable({
  providedIn: 'root',
})
export class MerchantListBaseService {
  protected resourceUrl: string;
  protected approveUrl: string;
  protected exportUrl: string;
  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      `user/kyc-list/all?userType=${UserType.MERCHANT}`
    );
    this.approveUrl = this.applicationConfigService.getEndpointFor(
      'user/paper-kyc/check'
    );
    this.exportUrl = this.applicationConfigService.getEndpointFor(
      'user/kyc-list/export'
    );
  }

  getMerchantList(params: {
    status?: KycStatus;
    query?: any;
  }): Observable<any> {
    const { status, query } = params;
    let url = this.resourceUrl;

    if (status) {
      const userLevel = KYC_STATUS_MAP[status].code;
      url += `&userLevel=${userLevel}`;
    }

    if (query) {
      const queryParams = {
        ...query,
        ...(query.userIdentity ? { userIdentity: query.userIdentity } : {}),
        page: query.page || 0,
        size: query.pageSize || 10,
        sort: query.sort || [],
      };

      url += `&${this.commonService.toQueryString(queryParams)}`;
    }

    return this.http.get(url);
  }

  updateMerchantStatus(
    merchant: any,
    remarks: string = '',
    isApproved: boolean
  ): Observable<any> {
    return this.http.patch(
      `${this.approveUrl}/${merchant.phoneNumber}?approved=${isApproved}`,
      {
        userId: merchant.userId,
        remarks: remarks,
      }
    );
  }
  exportMerchantList(params: { status?: KycStatus }): Observable<any> {
    const { status } = params;
    let url = this.exportUrl;
    if (status) {
      const userLevel = KYC_STATUS_MAP[status].code;
      url += `?userType=${UserType.MERCHANT}&userLevel=${userLevel}`;
    } else {
      url += `?userType=${UserType.MERCHANT}`;
    }
    return this.http.get(url, { responseType: 'arraybuffer' });
  }
}
