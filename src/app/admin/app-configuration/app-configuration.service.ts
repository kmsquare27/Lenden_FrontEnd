import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfig } from './app-configuration.model';
import { environment } from 'src/environments/environment';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

export interface AppConfigListResponse {
  responseCode: string;
  responseMessage: string;
  data: AppConfig[];
}

@Injectable({
  providedIn: 'root'
})
export class AppConfigurationService {
  private apiUrl = `${environment.baseUrl}/api/v1/meta/config`;

  constructor(private http: HttpClient, private tempRequestService: TempRequestService) { }

  getAppConfigs(): Observable<AppConfigListResponse> {
    return this.http.get<AppConfigListResponse>(`${this.apiUrl}/app/config-list`);
  }

  getAppConfigById(id: number): Observable<{ responseCode: string, responseMessage: string, data: AppConfig }> {
    return this.http.get<{ responseCode: string, responseMessage: string, data: AppConfig }>(`${this.apiUrl}/app/details/${id}`);
  }

  createAppConfig(appConfig: AppConfig, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data: appConfig,
      displayData,
      remarksDetails,
      url: '/api/v1/meta/config/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_APP_SETTINGS,
      remarks: 'ADD_APP_SETTINGS'
    };
    return this.tempRequestService.makeRequest(payload);
  }

  updateAppConfig(id: number, appConfig: AppConfig, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data: { id, ...appConfig },
      displayData,
      remarksDetails,
      url: '/api/v1/meta/config/update',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_APP_SETTINGS,
      remarks: 'EDIT_APP_SETTINGS'
    };
    return this.tempRequestService.makeRequest(payload);
  }
}
