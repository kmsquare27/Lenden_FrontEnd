import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { UserType } from 'src/app/shared/common/common.constant';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  DistributorFilter,
  KYC_STATUS_MAP,
  KycStatus,
} from '../../distributor.model';

@Injectable({
  providedIn: 'root',
})
export class DistributorListBaseService {
  protected resourceUrl: string;
  protected approveUrl: string;
  protected exportUrl: string;

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      `user/kyc-list/all?userType=${UserType.DISTRIBUTOR}`
    );
    this.approveUrl = this.applicationConfigService.getEndpointFor(
      'user/paper-kyc/check'
    );
    this.exportUrl = this.applicationConfigService.getEndpointFor(
      'user/kyc-list/export'
    );
  }

  getDistributorList(query?: DistributorFilter): Observable<any> {
    const { status, ...restQuery } = query || {};
    let url = this.resourceUrl;

    if (status) {
      const userLevel = KYC_STATUS_MAP[status as KycStatus].code;
      url += `&userLevel=${userLevel}`;
    }

    // Build query params with all filter values
    const queryParams = {
      ...restQuery,
      ...(query?.userIdentity ? { userIdentity: query.userIdentity } : {}),
      ...(query?.nid ? { nid: query.nid } : {}),
      ...(query?.dob ? { dob: this.commonService.formatDate(query.dob) } : {}),
      ...(query?.userType ? { userType: query.userType } : {}),
      ...(query?.fromDate
        ? { fromDate: this.commonService.formatDate(query.fromDate) }
        : {}),
      ...(query?.toDate
        ? { toDate: this.commonService.formatDate(query.toDate) }
        : {}),
      ...(query?.pageNumber !== undefined
        ? { pageNumber: query.pageNumber }
        : {}),
      ...(query?.pageSize !== undefined ? { pageSize: query.pageSize } : {}),
      ...(query?.sortBy ? { sortBy: query.sortBy } : {}),
      ...(query?.sortOrder ? { sortOrder: query.sortOrder } : {}),
    };

    url += `&${this.commonService.toQueryString(queryParams)}`;

    return this.http.get(url);
  }

  updateDistributorStatus(
    distributor: any,
    remarks: string = '',
    isApproved: boolean
  ): Observable<any> {
    return this.http.patch(
      `${this.approveUrl}/${distributor.phoneNumber}?approved=${isApproved}`,
      {
        userId: distributor.userId,
        remarks: remarks,
      }
    );
  }

  exportDistributorList(params: DistributorFilter): Observable<any> {
    const { status, ...restParams } = params;
    let url = this.exportUrl;

    if (status) {
      const userLevel = KYC_STATUS_MAP[status].code;
      url += `?userType=${UserType.DISTRIBUTOR}&userLevel=${userLevel}`;
    } else {
      url += `?userType=${UserType.DISTRIBUTOR}`;
    }

    const queryParams = {
      ...restParams,
      ...(params.userIdentity ? { userIdentity: params.userIdentity } : {}),
      ...(params.nid ? { nid: params.nid } : {}),
      ...(params.dob ? { dob: this.commonService.formatDate(params.dob) } : {}),
      ...(params.userType ? { userType: params.userType } : {}),
      ...(params.fromDate
        ? { fromDate: this.commonService.formatDate(params.fromDate) }
        : {}),
      ...(params.toDate
        ? { toDate: this.commonService.formatDate(params.toDate) }
        : {}),
    };
    url += `&${this.commonService.toQueryString(queryParams)}`;

    return this.http.get(url, { responseType: 'arraybuffer' });
  }
}
