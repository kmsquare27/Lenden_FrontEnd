import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { PromotionBannerFilter } from './promotion.models';

@Injectable({
  providedIn: 'root'
})
export class PromotionService {

  private url = "meta/promotional-banner"
  constructor(
    private http: HttpClient,
    private commonService: CommonService,
    protected tempRequestService: TempRequestService,
    private configService: ApplicationConfigService
  ) { }

  getPromotionList(query: PromotionBannerFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/all`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`);
  }

  create(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/meta/promotional-banner/save',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_PROMOTIONAL_BANNER,
      remarks: 'ADD_PROMOTIONAL_BANNER'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/save`, '/api/', 'v1/');
    // return this.http.post(`${api}`, payload);
  }

  edit(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/meta/promotional-banner/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_PROMOTIONAL_BANNER,
      remarks: 'EDIT_PROMOTIONAL_BANNER'
    }
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/edit`, '/api/', 'v1/');
    // return this.http.post(`${api}`,payload);
  }

  details(id:any) {
    const api = this.configService.getEndpointFor(`${this.url}/details/banner-id/${id}`, '/api/', 'v1/');
    return this.http.get(`${api}`);
  }

  getScheduleTypeList() {
    const api = this.configService.getEndpointFor(`meta/schedule-type/list`, '/api/', 'v1/');
    return this.http.get(`${api}`);
  }

  getNotificationTypeDropDown(){
    const api = this.configService.getEndpointFor(`meta/notification-type/list`);
    return this.http.get(api);
  }

  getlinkedFeatureTypeDropDown() {
    const api = this.configService.getEndpointFor(`meta/linked-feature/list`);
    return this.http.get(api);
  }
}
