import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { UserType } from 'src/app/shared/common/common.constant';
import { CommonService } from 'src/app/shared/services/common.service';
import { KYC_STATUS_MAP, KycStatus } from '../../customer.model';

@Injectable({
  providedIn: 'root',
})
export class CustomerListBaseService {
  protected resourceUrl: string;
  protected approveUrl: string;
  protected exportUrl: string;

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      `user/kyc-list/all?userType=${UserType.CUSTOMER}`
    );
    this.approveUrl = this.applicationConfigService.getEndpointFor(
      'user/paper-kyc/check'
    );
    this.exportUrl = this.applicationConfigService.getEndpointFor(
      'user/kyc-list/export'
    );
  }

  getCustomerList(params: {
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

  updateCustomerStatus(
    customer: any,
    remarks: string = '',
    isApproved: boolean
  ): Observable<any> {
    return this.http.patch(
      `${this.approveUrl}/${customer.phoneNumber}?approved=${isApproved}`,
      {
        userId: customer.userId,
        remarks: remarks,
      }
    );
  }
  exportCustomerList(params: { status?: KycStatus }): Observable<any> {
    const { status } = params;
    let url = this.exportUrl;
    if (status) {
      const userLevel = KYC_STATUS_MAP[status].code;
      url += `?userType=${UserType.CUSTOMER}&userLevel=${userLevel}`;
    } else {
      url += `?userType=${UserType.CUSTOMER}`;
    }
    return this.http.get(url, { responseType: 'arraybuffer' });
  }
}
