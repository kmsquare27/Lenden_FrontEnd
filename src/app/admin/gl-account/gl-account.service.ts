import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import {GlAccountFilter} from "./gl-account.model";

@Injectable({
  providedIn: 'root'
})
export class GlAccountService {

  resourceUrl: any;
  requestUrl: any

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('admin/account');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('admin/account');
  }

  getGlAccountDetails(id: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/glaccount-details/${id}`, { observe: 'response' });
  }

  getAllGlAccount(query?: GlAccountFilter): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}/glaccount-all?${options}`, { observe: 'response' });
  }

  createGlAccount(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/glaccount-create`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_GL_ACCOUNT,
      remarks: FeatureCodeEnum.ADD_GL_ACCOUNT
    }
    return this.tempRequestService.makeRequest(payload);
  }

  updateGlAccount(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/glaccount-edit`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_GL_ACCOUNT,
      remarks: FeatureCodeEnum.EDIT_GL_ACCOUNT
    }
    return this.tempRequestService.makeRequest(payload);
  }

  getAllGlAccountUsages(): Observable<any> {
    return this.http.get<any[]>(`${this.resourceUrl}/glaccount-usages`, { observe: 'response' });
  }

  getAllGlAccountTypes(): Observable<any> {
    return this.http.get<any[]>(`${this.resourceUrl}/glaccount-types`, { observe: 'response' });
  }
}
