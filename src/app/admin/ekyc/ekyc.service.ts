import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ConfiguredScore, IEkycStatResponse } from './ekyc.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { tap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class EkycService {
  protected resourceUrl = 'assets/demo/data/transaction-type.json';
  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('red-e-kyc-server');
  }

  query(params?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(params);
    return this.http.get<IEkycStatResponse[]>(
      `${this.resourceUrl}/kyc-request/list?${options}`
    );
  }

  getKycRequests(status: string, phoneNumber: string): Observable<any> {
    const params = { status, phoneNumber };
    return this.http.get(`${this.resourceUrl}/kyc-request/list`, { params });
  }

  getKycScoreMatchingDetails(verificationId: string, scoreConfigId: string | null): Observable<any> {
    console.log('Making API call with params:', { verificationId, scoreConfigId });
    let params = new HttpParams().set('verificationId', verificationId);
    
    if (scoreConfigId) {
      params = params.set('scoreConfigId', scoreConfigId);
    }
    
    const url = `${this.resourceUrl}/kyc-request/details`;
    console.log('API URL:', url);
    return this.http.get(url, { params }).pipe(
      tap(response => console.log('API Response:', response))
    );
  }

  getKycScores(): Observable<any> {
    return this.http.get(`${this.resourceUrl}/score-config/list`);
  }

  createScoreConfig(
    data: ConfiguredScore,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/red-e-kyc-server/score-config',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_EKYC_SCORE_SCALE,
      remarks: 'ADD_EKYC_SCORE_SCALE',
    };
    return this.tempRequestService.makeRequest(payload);
  }

  updateScoreConfig(
    data: ConfiguredScore,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/red-e-kyc-server/score-config/change-status',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.ACTIVE_EKYC_SCORE_SCALE_STATUS,
      remarks: 'ACTIVE_EKYC_MATCHING_SCORE_SCALE',
    };
    return this.tempRequestService.makeRequest(payload);
  }
}
