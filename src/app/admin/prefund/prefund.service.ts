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
export class PrefundService {
  protected prefundResourceUrl: string;
  protected basebankUrl: string;
  protected bankBranchUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.prefundResourceUrl = this.applicationConfigService.getEndpointFor(
      'send-money/e-money/prefunded'
    );
    this.basebankUrl =
      this.applicationConfigService.getEndpointFor('meta/bank/list');
    this.bankBranchUrl =
      this.applicationConfigService.getEndpointFor('meta/branches/list');
  }

  /**
   * Get bank list
   */
  getBankList(): Observable<any> {
    return this.http.get<any>(this.basebankUrl);
  }

  /**
   * Get branches by bank name
   */
  getBranches(bankName: string): Observable<any> {
    const fullUrl = `${this.bankBranchUrl}/${encodeURIComponent(bankName)}`;
    return this.http.get<any>(fullUrl);
  }

  /**
   * Create new prefund request
   * POST API - /api/v1/send-money/e-money/prefunded/create
   */
  createPrefundMakeRequest(data: any, displayData?: any): Observable<any> {
    const url = '/api/v1/send-money/e-money/prefunded/create';
    const payload = {
      data,
      displayData: displayData || data,
      url: url,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.PREFUND_CREATE,
      remarks: 'Create Prefund Request',
    };
    return this.tempRequestService.makeRequest(payload);
  }

  /**
   * Create new prefund request
   * POST API - /api/v1/send-money/e-money/prefunded/create
   */
  createPrefundRequest(data: any): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(
      'send-money/e-money/prefunded/create'
    );
    return this.http.post(api, data);
  }

  /**
   * Get all prefund requests
   * GET API - /api/v1/send-money/emoney/prefunded/list/all
   */
  queryAllPrefund(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any>(`${this.prefundResourceUrl}/list/all?${options}`);
  }

  /**
   * Get first level approved prefund requests
   * GET API - /api/v1/send-money/e-money/prefunded/list/final/first-level/approved
   */
  queryFirstLevelPrefund(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any>(
      `${this.prefundResourceUrl}/list/final/first-level/approved?${options}`
    );
  }

  /**
   * Get second level approved prefund requests
   * GET API - /api/v1/send-money/e-money/prefunded/list/final/approved
   */
  querySecondLevelPrefund(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any>(
      `${this.prefundResourceUrl}/list/final/approved?${options}`
    );
  }

  /**
   * Get prefund request by ID
   */
  find(id: any): Observable<any> {
    return this.http.get<any>(`${this.prefundResourceUrl}/get/by/${id}`, {
      observe: 'response',
    });
  }

  /**
   * Update first level prefund status
   * PUT API - /api/v1/send-money/e-money/prefunded/update/first-level/status
   */
  updatePrefundFirstLevelMakeStatus(
    data: any,
    displayData?: any
  ): Observable<any> {
    const url =
      '/api/v1/send-money/e-money/prefunded/update/first-level/status';
    const requestPayload = {
      data: data,
      displayData: displayData || data,
      url: url,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.PREFUND_FIRST_LEVEL_APPROVE,
      remarks: 'Prefund First Level Approval',
    };
    return this.tempRequestService.makeRequest(requestPayload);
  }

  /**
   * Update first level prefund status
   * PUT API - /api/v1/send-money/e-money/prefunded/update/first-level/status
   */
  updatePrefundFirstLevelStatus(data: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor(
      'send-money/e-money/prefunded/update/first-level/status'
    );

    return this.http.put(url, data);
  }

  /**
   * Update second level prefund status
   * PUT API - /api/v1/send-money/e-money/prefunded/update/status
   */
  updatePrefundSecondLevelMakeStatus(
    data: any,
    displayData?: any
  ): Observable<any> {
    const url = '/api/v1/send-money/e-money/prefunded/update/status';
    const requestPayload = {
      data: data,
      displayData: displayData || data,
      url: url,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.PREFUND_SECOND_LEVEL_APPROVE,
      remarks: 'Prefund Second Level Approval',
    };
    return this.tempRequestService.makeRequest(requestPayload);
  }

  /**
   * Update first level prefund status
   * PUT API - /api/v1/send-money/e-money/prefunded/update/first-level/status
   */
  updatePrefundSecondLevelStatus(data: any): Observable<any> {
    const url = this.applicationConfigService.getEndpointFor(
      'send-money/e-money/prefunded/update/status'
    );

    return this.http.put(url, data);
  }
}
