import {Injectable} from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {OptionInfo} from "./option.model";
import {Observable} from "rxjs";
import {TempRequestService} from "../../core/services/temp-request.service";
import {ActionTypeEnum} from "../../shared/Entity/action-type.enum";
import {FeatureCodeEnum} from "../../shared/Entity/feature-code.enum";
import {CommonService} from "../../shared/services/common.service";
import {ApplicationConfigService} from "../../core/config/application-config.service";

@Injectable({
  providedIn: 'root'
})
export class OptionService {
  protected requestUrl: any;

  private url = 'util';
  // private bbaseUrl = 'http://localhost:8080/api/v1/util';

  // private baseUrl = 'cobranded-card-money-withdraw/client-feature-config';
  constructor(private commonService: CommonService,
              private configService: ApplicationConfigService,
              private http: HttpClient,
              protected tempRequestService: TempRequestService)
             {this.requestUrl = this.configService.getRequestUrlFor(
                               'util')}

  getOptions() {
    const baseUrl = this.configService.getEndpointFor(
      `util/options`,
      '/api/',
      'v1/'
    );
    return this.http.get(`${baseUrl}`);
  }

  create(data: OptionInfo, displayData: any, remarksDetails: any): Observable<any> {
    console.log('Data', data);
    const payload = {

      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/save-option`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_USSD_OPTION,
      remarks: FeatureCodeEnum.ADD_USSD_OPTION,
    };
    console.log("payload create option", payload);
    return this.tempRequestService.makeRequest(payload);
  }

  // updateOption(optionInfo: OptionInfo) {
  //   return this.http.post(`${this.bbaseUrl}/update-option`, optionInfo);
  // }
  updateOption(data: OptionInfo, displayData: any, remarksDetails: any): Observable<any> {
    console.log('Data', data);
    const payload = {

      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/update-option`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.UPDATE_USSD_OPTION,
      remarks: FeatureCodeEnum.UPDATE_USSD_OPTION,
    };
    console.log("payload create option", payload);
    return this.tempRequestService.makeRequest(payload);
  }
  getOption(id: any): Observable<any> {
    const baseUrl = this.configService.getEndpointFor(
      `util/option/`,
      '/api/',
      'v1/'
    );
    return this.http.get<any>(`${baseUrl}${id}`, {observe: 'response'});

  }
}
