import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ISliderBannerForm } from './slider-banner.model';


@Injectable({
  providedIn: 'root'
})
export class SliderBannerService {
  resourceUrl: string;
  requestUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected configService: ApplicationConfigService,
  ) {
    this.resourceUrl = this.configService.getEndpointFor('meta/slider-banner');
    this.requestUrl = this.configService.getRequestUrlFor('meta/slider-banner');
  }

  sliderBannerList(query:any): Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
    return this.http.get<any>(`${this.resourceUrl}/all?${queryStr}`, { observe: 'response' });
  }

  sliderBannerDetails(id:any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/slider-banner-id/${id}`, { observe: 'response' });
  }

  create(data: ISliderBannerForm, displayData: any, remarksDetails: any) : Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/meta/slider-banner/save',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_SLIDER_BANNER,
      remarks: 'ADD_SLIDER_BANNER'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: ISliderBannerForm, displayData: any, remarksDetails: any) : Observable<any> {
    
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/meta/slider-banner/edit',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_SLIDER_BANNER,
      remarks: 'EDIT_SLIDER_BANNER'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  getScheduleTypeList() {
    const api = this.configService.getEndpointFor(`meta/schedule-type/list`, '/api/', 'v1/');
    return this.http.get(`${api}`);
  }

  getlinkedFeatureTypeDropDown() {
    const api = this.configService.getEndpointFor(`meta/linked-feature/list`);
    return this.http.get(api);
  }

  makerPreValidation(payload: any,): Observable<any> {
    return this.http.post(`${this.resourceUrl}/request/validate`, payload);
  }
}
