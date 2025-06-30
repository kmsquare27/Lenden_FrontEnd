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
export class CommissionConfigService {
  protected resourceUrl: string;
  protected requestUrl: string;
  protected multiWalletUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor(
      'charge-and-fee/commission-config'
    );
    this.requestUrl = this.applicationConfigService.getRequestUrlFor(
      'charge-and-fee/commission-config'
    );
    this.multiWalletUrl =
      this.applicationConfigService.getEndpointFor('multi-wallet');
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/add`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_COMMISSION_CONFIG,
      remarks: FeatureCodeEnum.ADD_COMMISSION_CONFIG,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/update`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_COMMISSION_CONFIG,
      remarks: FeatureCodeEnum.EDIT_COMMISSION_CONFIG,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  find(id: string): Observable<any> {
    return this.http.get<any>(`${this.resourceUrl}/details/${id}`, {
      observe: 'response',
    });
  }

  query(query?: any): Observable<any[]> {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get<any[]>(`${this.resourceUrl}/all?${options}`);
  }

  getWalletListByUserType(userType: number): Observable<any> {
    const api = `${this.multiWalletUrl}/wallet/get-list-by-user-type/${userType}`;
    return this.http.get<any>(api);
  }
}
