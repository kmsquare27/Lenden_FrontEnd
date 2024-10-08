import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { AppSettingsFilter } from './app-settings.models';

@Injectable({
  providedIn: 'root'
})
export class AppsettingsService {

  private url = "meta/application-setting";
  constructor(
    private http: HttpClient,
    private commonService: CommonService,
    protected tempRequestService: TempRequestService,
    private configService: ApplicationConfigService
  ) { }

  getList(query: AppSettingsFilter, service: any) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${service}/application-setting/all`);

    return this.http.get(`${api}?${queryStr}`);
  }

  appSettingsServices() {
    const api = this.configService.getEndpointFor(`${this.url}/services`);
    return this.http.get(`${api}`);
  }

  createSettings(appSettings: any, service: any, displayData: any, remarksDetails: any) {
    const payload = {
      data: appSettings,
      displayData,
      remarksDetails,
      url: `/api/v1/${service}/application-setting/add`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_APP_SETTINGS,
      remarks: 'ADD_APP_SETTINGS'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/add`, '/api/', 'v1/');
    // return this.http.post(api, payload);
  }

  editSettings(appSettings: any, service: any, displayData: any, remarksDetails: any) {
    const payload = {
      data: appSettings,
      displayData,
      remarksDetails,
      url: `/api/v1/${service}/application-setting/edit`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_APP_SETTINGS,
      remarks: 'EDIT_APP_SETTINGS'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/edit`, '/api/', 'v1/');
    // return this.http.post(api, payload);
  }

  getSettingsDetails(code: any, service: any) {
    const api = this.configService.getEndpointFor(`${service}/application-setting/details`);
    return this.http.get(`${api}/${code}`);
  }

  getAppSettingsDropDownByCode(code:any) {
    const api = this.configService.getEndpointFor(`${this.url}/format/code/${code}`);
    return this.http.get(api);
  }

}