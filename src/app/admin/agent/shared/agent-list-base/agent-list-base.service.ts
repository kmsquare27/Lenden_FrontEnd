import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { KYC_STATUS_MAP, KycStatus } from '../../agent.model';
import { UserType } from 'src/app/shared/common/common.constant';

@Injectable({
  providedIn: 'root',
})
export class AgentListBaseService {
  protected resourceUrl: string;
  protected approveUrl: string;
  protected exportUrl: string;

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected commonService: CommonService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      `user/kyc-list/all?userType=${UserType.AGENT}`
    );
    this.approveUrl = this.applicationConfigService.getEndpointFor(
      'user/paper-kyc/check'
    );
    this.exportUrl = this.applicationConfigService.getEndpointFor(
      'user/kyc-list/export'
    );
  }

  getAgentList(params: { status?: KycStatus; query?: any }): Observable<any> {
    const { status, query } = params;
    let url = this.resourceUrl;

    // Add status filter if provided
    if (status) {
      const userLevel = KYC_STATUS_MAP[status].code;
      url += `&userLevel=${userLevel}`;
    }

    // Add all query parameters
    if (query) {
      const queryParams = {
        ...query,
        // Remove userIdentity if it's empty
        ...(query.userIdentity ? { userIdentity: query.userIdentity } : {}),
        // Ensure pagination parameters are included
        page: query.page || 0,
        size: query.pageSize || 10,
        sort: query.sort || [],
      };

      url += `&${this.commonService.toQueryString(queryParams)}`;
    }

    return this.http.get(url);
  }

  updateAgentStatus(
    agent: any,
    remarks: string = '',
    isApproved: boolean
  ): Observable<any> {
    return this.http.patch(
      `${this.approveUrl}/${agent.phoneNumber}?approved=${isApproved}`,
      {
        userId: agent.userId,
        remarks: remarks,
      }
    );
  }
  exportAgentList(params: { status?: KycStatus }): Observable<any> {
    const { status } = params;
    let url = this.exportUrl;
    if (status) {
      const userLevel = KYC_STATUS_MAP[status].code;
      url += `?userType=${UserType.AGENT}&userLevel=${userLevel}`;
    } else {
      url += `?userType=${UserType.AGENT}`;
    }
    return this.http.get(url, { responseType: 'arraybuffer' });
  }
}
