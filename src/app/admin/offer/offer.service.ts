import { HttpClient } from '@angular/common/http';
import {Injectable} from '@angular/core';
import {Observable} from 'rxjs';
import {ApplicationConfigService} from 'src/app/core/config/application-config.service';
import {TempRequestService} from 'src/app/core/services/temp-request.service';
import {ActionTypeEnum} from 'src/app/shared/Entity/action-type.enum';
import {FeatureCodeEnum} from 'src/app/shared/Entity/feature-code.enum';
import {CommonService} from 'src/app/shared/services/common.service';
import {AppsettingsService} from '../application-settings/appsettings.service';
import {IOffer, IOfferFilter} from './offer.model';

@Injectable({
  providedIn: 'root'
})
export class OfferService {
  resourceUrl: any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
    protected appsettingsService: AppsettingsService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('meta/offer');
  }

  find(code: string): Observable<any> {
    return this.http.get<IOffer>(`${this.resourceUrl}/details/offer-code/${code}`, {observe: 'response'});
  }

  query(query?: IOfferFilter): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<IOffer[]>(`${this.resourceUrl}/all?${options}`);
  }

  getActionCode() {
    return this.appsettingsService.getAppSettingsDropDownByCode('1007');
  }

  getStatus() {
    return this.appsettingsService.getAppSettingsDropDownByCode('1009');
  }

  termsAndConditions(userType: any): Observable<any> {
    const api = this.applicationConfigService.getEndpointFor(`meta/terms-and-conditions/${userType}/all`)
    return this.http.get<any>(api, {observe: 'response'});
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/meta/offer/save',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_OFFER,
      remarks: 'ADD_OFFER'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<any>(
    //   `${this.resourceUrl}/save`,
    //   payload,
    //   { observe: 'response' }
    // );
  }

  edit(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/meta/offer/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_OFFER,
      remarks: 'EDIT_OFFER'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<any>(
    //   `${this.resourceUrl}/save`,
    //   payload,
    //   { observe: 'response' }
    // );
  }
}


