import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root',
})
export class ReportService {
  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService
  ) {}

  query(userType: any, queryParams?: any): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      `${userType}/report/all`
    );
    const options: any = this.commonService.toQueryString(queryParams);
    return this.http.get<any>(`${resourceUrl}?${options}`, {
      observe: 'response',
    });
  }

  find(userType: any, userIdentity: any): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      `${userType}/report/details/${userIdentity}`
    );
    return this.http.get<any>(`${resourceUrl}`, { observe: 'response' });
  }

  balanceQuery(userType: any, queryParams?: any): Observable<any> {
    let resourceUrl;
    if (userType === 'merchant') {
      resourceUrl = this.applicationConfigService.getEndpointFor(
        `merchant/accounts/balance/report/all`
      );
    } else {
      resourceUrl = this.applicationConfigService.getEndpointFor(
        `${userType}/report/wallet-balance/all`
      );
    }

    const options: any = this.commonService.toQueryString(queryParams);
    return this.http.get<any>(`${resourceUrl}?${options}`, {
      observe: 'response',
    });
  }

  balanceDetails(userType: any, userIdentity: any): Observable<any> {
    let resourceUrl;
    console.log('userType', userType);
    if (userType === 'merchant') {
      resourceUrl = this.applicationConfigService.getEndpointFor(
        `merchant/details/accounts/balance/${userIdentity}`
      );
    } else {
      resourceUrl = this.applicationConfigService.getEndpointFor(
        `${userType}/report/wallet-balance/details/${userIdentity}`
      );
    }
    return this.http.get<any>(`${resourceUrl}`, { observe: 'response' });
  }

  export(userType: any, queryParams?: any) {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      `${userType}/report/wallet-balance/export-pdf`
    );
    const options: any = this.commonService.toQueryString(queryParams);
    return this.http.get(`${resourceUrl}?${options}`, {
      responseType: 'arraybuffer',
    });
  }

  getGlAccountStatement(
    startDate: string,
    endDate: string,
    glAccountId: string
  ) {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'core/admin/cbs-report/gl-account-statement'
    );
    console.log('glaccount stetment api endpoint', resourceUrl);
    const params = {
      startDate: startDate,
      endDate: endDate,
      glAccountId: glAccountId,
    };

    return this.http.get<any>(resourceUrl, { params });
  }
  exportGLAccountStatement(
    startDate: string,
    endDate: string,
    glAccountId: string
  ) {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'core/admin/cbs-report/gl-account-statement/export'
    );

    const queryParams = {
      startDate,
      endDate,
      glAccountId,
    };

    const options = this.commonService.toQueryString(queryParams);

    return this.http.get(`${resourceUrl}?${options}`, {
      responseType: 'arraybuffer',
    });
  }
}
