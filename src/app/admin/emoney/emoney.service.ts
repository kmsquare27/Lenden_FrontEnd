import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { IEmoneyRequestFilter } from './emoney.model';

@Injectable({
  providedIn: 'root',
})
export class EmoneyService {
  resourceUrl: string;
  requestUrl: string;
  distributorEMoneyRequest: string;
  newBankList: string;
  basebankUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('merchant/e-money');
    this.requestUrl =
      this.applicationConfigService.getRequestUrlFor('merchant/e-money');
    this.distributorEMoneyRequest =
      this.applicationConfigService.getEndpointFor('send-money/e-money');
    this.newBankList =
      this.applicationConfigService.getEndpointFor('meta/e-money');
    this.basebankUrl = this.applicationConfigService.getEndpointFor(
      'meta/e-money/bank/list'
    );
  }

  createRequest(data: any): Observable<any> {
    // const url = `${this.requestUrl}/request/create`;
    // const payload = {
    //   data,
    //   url,
    //   actionType: ActionTypeEnum.POST,
    //   featureCode: FeatureCodeEnum.INITIATE_EMONEY_REQUEST,
    //   remarks: FeatureCodeEnum.INITIATE_EMONEY_REQUEST
    // }
    // return this.tempRequestService.makeRequest(payload);
    return this.http.post(
      `${this.distributorEMoneyRequest}/request/create`,
      data
    );
  }

  createDistributorEMoneyRequest(data: any): Observable<any> {
    // const url = `${this.requestUrl}/request/create`;
    // const payload = {
    //   data,
    //   url,
    //   actionType: ActionTypeEnum.POST,
    //   featureCode: FeatureCodeEnum.INITIATE_EMONEY_REQUEST,
    //   remarks: FeatureCodeEnum.INITIATE_EMONEY_REQUEST
    // }
    // return this.tempRequestService.makeRequest(payload);
    return this.http.post(
      `${this.distributorEMoneyRequest}/request/create`,
      data
    );
  }

  createDistributorPayoutRequest(data: any): Observable<any> {
    // const url = `${this.requestUrl}/request/create`;
    // const payload = {
    //   data,
    //   url,
    //   actionType: ActionTypeEnum.POST,
    //   featureCode: FeatureCodeEnum.INITIATE_EMONEY_REQUEST,
    //   remarks: FeatureCodeEnum.INITIATE_EMONEY_REQUEST
    // }
    // return this.tempRequestService.makeRequest(payload);
    return this.http.post(
      `${this.distributorEMoneyRequest}/request/payout-create`,
      data
    );
  }

  updateRequest(payload: any): Observable<any> {
    // const url = `${this.requestUrl}/request/update/data`;
    // const payload = {
    //   data,
    //   url,
    //   actionType: ActionTypeEnum.PUT,
    //   featureCode: FeatureCodeEnum.UPDATE_EMONEY_REQUEST,
    //   remarks: FeatureCodeEnum.UPDATE_EMONEY_REQUEST
    // }
    // return this.tempRequestService.makeRequest(payload);
    return this.http.put(`${this.resourceUrl}/request/update/data`, payload);
  }

  find(id: any): Observable<any> {
    return this.http.get<any>(
      `${this.distributorEMoneyRequest}/request/get/by/${id}`,
      {
        observe: 'response',
      }
    );
  }

  getFeatureCode(id: any): Observable<any> {
    return this.http.get<any>(
      `${this.distributorEMoneyRequest}/request/get/by/${id}`,
      {
        observe: 'response',
      }
    );
  }

  queryAll(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.distributorEMoneyRequest}/request/list/all?${options}`,
      { observe: 'response' }
    );
  }

  queryPayoutAll(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.distributorEMoneyRequest}/request/list/payout-all?${options}`,
      { observe: 'response' }
    );
  }

  queryMaker(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.resourceUrl}/request/list/maker?${options}`,
      { observe: 'response' }
    );
  }

  firstLevelEmoneyList(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.distributorEMoneyRequest}/request/list/final/first-level/approved?${options}`,
      { observe: 'response' }
    );
  }

  queryChecker(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.distributorEMoneyRequest}/request/list/final/approved?${options}`,
      { observe: 'response' }
    );
  }

  queryCheckerPayout(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(
      `${this.distributorEMoneyRequest}/request/list/final/payout-approved?${options}`,
      { observe: 'response' }
    );
  }
  updateFirstLevelEmoneyStatus(payload: any): Observable<any> {
    return this.http.put<any[]>(
      `${this.distributorEMoneyRequest}/request/update/first-level/status`,
      payload,
      { observe: 'response' }
    );
  }

  updateStatus(payload: any): Observable<any> {
    return this.http.put<any[]>(
      `${this.distributorEMoneyRequest}/request/update/status`,
      payload,
      { observe: 'response' }
    );
  }

  updatePayoutStatus(payload: any): Observable<any> {
    return this.http.put<any[]>(
      `${this.distributorEMoneyRequest}/request/payout/update/status`,
      payload,
      { observe: 'response' }
    );
  }

  emoneyStatusList(): Observable<any> {
    return this.http.get<any[]>(`${this.resourceUrl}/request/status/list`, {
      observe: 'response',
    });
  }

  deleteReq(id: any): Observable<any> {
    return this.http.get<any[]>(`${this.resourceUrl}/request/delete/${id}`, {
      observe: 'response',
    });
  }

  bankList(): Observable<any> {
    return this.http.get<any>(`${this.basebankUrl}`, {
      observe: 'response',
    });
  }

  bankList1(): Observable<any> {
    return this.http.get<any>(`${this.newBankList}/bank/list`, {
      observe: 'response',
    });
  }

  exportRequestHistory(model: IEmoneyRequestFilter) {
    let query: IEmoneyRequestFilter = JSON.parse(JSON.stringify(model));
    query.pageNumber = 0;
    query.pageSize = -1;
    const options: any = this.commonService.toQueryString(query) ?? '';
    const api = `${this.distributorEMoneyRequest}/request/list/all/payout-export?${options}`;

    return this.http.get(`${api}`, { responseType: 'arraybuffer' });
  }
}
