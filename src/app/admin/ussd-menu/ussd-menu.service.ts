import { Injectable } from '@angular/core';
import {HttpClient} from "@angular/common/http";
import {Observable} from "rxjs";
import {MenuInfo} from "./ussd-menu.model";
import {TempRequestService} from "../../core/services/temp-request.service";
import {ApplicationConfigService} from "../../core/config/application-config.service";
import {OptionInfo} from "../option/option.model";
import {ActionTypeEnum} from "../../shared/Entity/action-type.enum";
import {FeatureCodeEnum} from "../../shared/Entity/feature-code.enum";

@Injectable({
  providedIn: 'root'
})
export class UssdMenuService {
  protected requestUrl: any;

  // private baseUrl = 'http://localhost:8080/api/v1';
  constructor(private http: HttpClient,
              protected tempRequestService: TempRequestService,
              private configService: ApplicationConfigService)
             {this.requestUrl = this.configService.getRequestUrlFor(
                             'util'); }

  getMenus() {
    const baseUrl = this.configService.getEndpointFor(
        `util`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${baseUrl}/menus`);
  }

  // saveMenu(menuInfo: MenuInfo) {
  //   return this.http.post(`${this.baseUrl}/util/save-menu`, menuInfo);
  // }
  saveMenu(data: MenuInfo, displayData: any, remarksDetails: any): Observable<any> {
    console.log('Data', data);
    const payload = {

      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/save-menu`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_USSD_MENU,
      remarks: FeatureCodeEnum.ADD_USSD_MENU,
    };
    console.log("payload create option", payload);
    return this.tempRequestService.makeRequest(payload);
  }

  // updateMenu(menuInfo: MenuInfo) {
  //   return this.http.post(`${this.baseUrl}/util/update-menu`, menuInfo);
  // }
  updateMenu(data: OptionInfo, displayData: any, remarksDetails: any): Observable<any> {
    console.log('Data', data);
    const payload = {

      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/update-menu`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.UPDATE_USSD_MENU,
      remarks: FeatureCodeEnum.UPDATE_USSD_MENU,
    };
    console.log("payload create option", payload);
    return this.tempRequestService.makeRequest(payload);
  }
  getMenu(id: any): Observable<any> {
    const baseUrl = this.configService.getEndpointFor(
        `util`,
      '/api/',
      'v1/'
    );
    return this.http.get<any>(`${baseUrl}/menu/${id}`, { observe: 'response' });
  }
  getAllCharges() {
    const baseUrl = this.configService.getEndpointFor(
        `telco`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${baseUrl}/all-charges`);
  }
}
