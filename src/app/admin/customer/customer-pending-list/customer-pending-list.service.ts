import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  KYC_STATUS_MAP,
  KycStatus,
} from '../../distributor/distributor-list/distributor-list.component';

@Injectable({
  providedIn: 'root',
})
export class CustomerPendingListService {
  protected resourceUrl: string;
  protected approveUrl: string;

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'user/kyc-list/all?userType=1'
    );
    this.approveUrl = this.applicationConfigService.getEndpointFor(
      'user/paper-kyc/check'
    );
  }

  getCustomerPendingList(params: {
    status: KycStatus;
    query?: any;
  }): Observable<any> {
    const { status, query } = params;
    const userLevel = KYC_STATUS_MAP[status].code;
    const url = query
      ? `${
          this.resourceUrl
        }&userLevel=${userLevel}&${this.commonService.toQueryString(query)}`
      : `${this.resourceUrl}&userLevel=${userLevel}`;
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
}
