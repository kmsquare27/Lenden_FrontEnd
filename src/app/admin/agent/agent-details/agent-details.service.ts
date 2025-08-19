import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root',
})
export class AgentDetailsService {
  resourceUrl: any;
  resourceUrlBankList: any;
  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'user/onboarding-details'
    );
    this.resourceUrlBankList =
      this.applicationConfigService.getEndpointFor('user/bank/list');
  }

  getAgentDetails(mobile: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${mobile}`, {
      observe: 'response',
    });
  }
  getAgentBankList(mobile: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrlBankList}/${mobile}`, {
      observe: 'response',
    });
  }
  updateDsrDistributor({
    data,
    displayData,
    remarksDetails,
  }:{
    data: any,
    displayData: any,
    remarksDetails: any,
  }): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/user/update-distributor-parent`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.AGENT_DSR_DISTRIBUTOR_UPDATE,
      remarks: FeatureCodeEnum.AGENT_DSR_DISTRIBUTOR_UPDATE,
    };
    return this.tempRequestService.makeRequest(payload);
  }
}
