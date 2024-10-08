import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {ApplicationConfigService} from 'src/app/core/config/application-config.service';
import {TempRequestService} from 'src/app/core/services/temp-request.service';
import {CommonService} from 'src/app/shared/services/common.service';
import {MerchantRegistrationFilter} from "./merchant-registration.model";
import {Observable} from "rxjs";
import {ActionTypeEnum} from "../../shared/Entity/action-type.enum";
import {FeatureCodeEnum} from "../../shared/Entity/feature-code.enum";

@Injectable({
  providedIn: 'root'
})
export class MerchantRegistrationService {

  resourceUrl: any;
  requestUrl: any;
  requestUrlforUpdate: any;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('merchant/business-type');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('merchant/business-type/create');
    this.requestUrlforUpdate = this.applicationConfigService.getRequestUrlFor('merchant/business-type');
  }

  getMerchantRegistrationList(query?: MerchantRegistrationFilter) {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get(`${this.resourceUrl}/all?${options}`);
  }

  createMerchant(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_BUSINESS_TYPE,
      remarks: FeatureCodeEnum.ADD_BUSINESS_TYPE
    }
    return this.tempRequestService.makeRequest(payload);
  }

  getParent(): Observable<any> {
    return this.http.get<any[]>(`${this.resourceUrl}/parent-types`, { observe: 'response' });
  }

  findMerchantRegistered(id: any): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/${id}`, { observe: 'response' });
  }

  updateMerchantType(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrlforUpdate}/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_BUSINESS_TYPE,
      remarks: FeatureCodeEnum.EDIT_BUSINESS_TYPE
    }
    return this.tempRequestService.makeRequest(payload);
  }

}
