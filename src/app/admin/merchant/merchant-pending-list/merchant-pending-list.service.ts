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
export class MerchantPendingListService {
  protected resourceUrl: string;
  protected approveUrl: string;

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'user/kyc-list/all?userType=2'
    );
    this.approveUrl = this.applicationConfigService.getEndpointFor(
      'user/paper-kyc/check'
    );
  }

  getMerchantPendingList(params: {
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

  updateMerchantStatus(
    merchant: any,
    remarks: string = '',
    isApproved: boolean
  ): Observable<any> {
    return this.http.patch(
      `${this.approveUrl}/${merchant.phoneNumber}?approved=${isApproved}`,
      {
        userId: merchant.userId,
        remarks: remarks
      }
    );
  }
}
