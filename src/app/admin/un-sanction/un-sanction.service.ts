import { HttpClient, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IUNSanctionEditPayload,
  IUNSanctionedUser,
} from './un-sanction.model';

export type EntityResponseType = HttpResponse<IUNSanctionedUser>;

@Injectable({
  providedIn: 'root',
})
export class UnSanctionService {
  protected resourceUrl: string;
  protected requestUrl: string;
  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
    protected commonService: CommonService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('user/un-sanction');
    this.requestUrl =
      this.applicationConfigService.getRequestUrlFor('user/un-sanction');
  }

  query(params?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(params);
    const url = options
      ? `${this.resourceUrl}/list/all?${options}`
      : `${this.resourceUrl}/list/all`;
    return this.http.get<IUNSanctionedUser[]>(url);
  }

  find(nid: string): Observable<EntityResponseType> {
    return this.http.get<IUNSanctionedUser>(
      `${this.resourceUrl}/details/${nid}`,
      { observe: 'response' }
    );
  }

  saveUnSanctionInfo(data: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/save`, data);
  }

  create(
    data: IUNSanctionedUser,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/user/un-sanction/save',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_UN_SANCTIONED_USER,
      remarks: 'ADD_UN_SANCTIONED_USER',
    };
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<ITransactionFeature>(`${this.resourceUrl}/save`, transactionFeature, { observe: 'response' });
  }

  update(
    data: IUNSanctionEditPayload,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/user/un-sanction/edit',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_UN_SANCTIONED_USER,
      remarks: 'EDIT_SANCTIONED_USER',
    };
    return this.tempRequestService.makeRequest(payload);
  }
  checkUnSanctionedUser(mobileNo: string | null): Observable<any> {
    return this.http.get<any>(
      `${this.applicationConfigService.getEndpointFor(
        'user/un-sanction/check-phone'
      )}/${mobileNo}`
    );
  }

  downloadBulkUpdateTemplate(): Observable<HttpResponse<Blob>> {
    return this.http.get(
      `${this.applicationConfigService.getEndpointFor(
        'user/un-sanction/sanction-screening/bulk-update-template'
      )}`,
      {
        observe: 'response',
        responseType: 'blob',
      }
    );
  }

  uploadBulkUpdate(file: File, status: boolean): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);

    return this.http.post(
      `${this.applicationConfigService.getEndpointFor(
        'user/un-sanction/sanction-screening/bulk-update'
      )}?status=${status}`,
      formData
    );
  }
}
