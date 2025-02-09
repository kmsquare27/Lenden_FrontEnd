import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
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
    protected applicationConfigService: ApplicationConfigService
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
}
