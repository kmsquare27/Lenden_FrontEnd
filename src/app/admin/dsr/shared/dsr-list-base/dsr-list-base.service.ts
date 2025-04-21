import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DsrFilter, KYC_STATUS_MAP, KycStatus } from '../../dsr.model';
import { UserType } from 'src/app/shared/common/common.constant';

@Injectable({
  providedIn: 'root',
})
export class DsrListBaseService {
  protected resourceUrl: string;
  protected approveUrl: string;
  protected exportUrl: string;

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      `user/kyc-list/all?userType=${UserType.DSR}`
    );
    this.approveUrl = this.applicationConfigService.getEndpointFor(
      'user/paper-kyc/check'
    );
    this.exportUrl = this.applicationConfigService.getEndpointFor(
      'user/kyc-list/export'
    );
  }

  getDsrList(query?: DsrFilter): Observable<any> {
   const { status, ...restQuery } = query || {};
    let url = this.resourceUrl;

    if (status) {
      const userLevel = KYC_STATUS_MAP[status as KycStatus].code;
     url += `&userLevel=${userLevel}`;
   }

   const queryParams = {
     ...restQuery,
     pageNumber: 0,
     ...(query?.userIdentity ? { userIdentity: query.userIdentity } : {}),
   };
   url += `&${this.commonService.toQueryString(queryParams)}`;

   return this.http.get(url);
  }

  updateDsrStatus(
    dsr: any,
    remarks: string = '',
    isApproved: boolean
  ): Observable<any> {
    return this.http.patch(
      `${this.approveUrl}/${dsr.phoneNumber}?approved=${isApproved}`,
      {
        userId: dsr.userId,
        remarks: remarks,
      }
    );
  }
  exportDsrList(params: { status?: KycStatus }): Observable<any> {
    const { status } = params;
    let url = this.exportUrl;
    if (status) {
      const userLevel = KYC_STATUS_MAP[status].code;
      url += `?userType=${UserType.DSR}&userLevel=${userLevel}`;
    } else {
      url += `?userType=${UserType.DSR}`;
    }
    return this.http.get(url, { responseType: 'arraybuffer' });
  }
}
