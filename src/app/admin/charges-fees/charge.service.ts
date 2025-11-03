import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { ChargeFilter, ICharge } from 'src/app/admin/charges-fees/charge.model';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root',
})
export class ChargeService {
  private url = 'charge-and-fee';

  constructor(
    private http: HttpClient,
    private configService: ApplicationConfigService,
    private commonService: CommonService,
    protected tempRequestService: TempRequestService
  ) {}

  getChargeList(query: ChargeFilter): Observable<ICharge[]> {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/config/all`);
    console.log(api);
    return this.http.get<ICharge[]>(`${api}?${queryStr}`);
  }

  create(data: ICharge): Observable<any> {
    const payload = {
      data,
      url: '/api/v1/charge-and-fee/config/add',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_CHARGE_CONFIG,
      remarks: 'ADD_CHARGE_CONFIG',
    };
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/config/add`);
    // return this.http.post<any>(api,payload);
  }

  edit(data: ICharge): Observable<any> {
    const payload = {
      data,
      url: '/api/v1/charge-and-fee/config/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_CHARGE_CONFIG,
      remarks: 'EDIT_CHARGE_CONFIG',
    };
    return this.tempRequestService.makeRequest(payload);
    // const api = this.configService.getEndpointFor(`${this.url}/config/edit`);
    // return this.http.post<ICharge>(api, payload);
  }

  chargeDetails(id: any): Observable<ICharge> {
    const api = this.configService.getEndpointFor(
      `${this.url}/config/details/${id}`
    );
    return this.http.get<ICharge>(api);
  }

  getCategoryCodeDropDown() {
    const api = this.configService.getEndpointFor(
      `${this.url}/transaction-config/transaction-category-list`
    );
    return this.http.get(api);
  }
  getFeatureCodeDropDown() {
    const api = this.configService.getEndpointFor(
      `${this.url}/transaction-config/transaction-feature-list`
    );
    return this.http.get(api);
  }
  getChargeSelectorList() {
    const api = this.configService.getEndpointFor(
      `${this.url}/transaction-amount-charge/charge-selector/list`
    );
    return this.http.get(api);
  }

  getSelectorFlagDropDown() {
    const api = this.configService.getEndpointFor(
      `${this.url}/config/limit-selector-flags`
    );
    return this.http.get(api);
  }

  getGroupListDrowpDown() {
    const api = this.configService.getEndpointFor(`${this.url}/group/list`);
    return this.http.get(api);
  }

  getGroupListDrowpDown2() {
    const api = this.configService.getEndpointFor(`charge-and-fee/group/list`);
    return this.http.get(api);
  }

  getUserTypeDropDown() {
    const api = this.configService.getEndpointFor(`${this.url}/user-type/list`);
    return this.http.get(api);
  }

  getFeatureCodeByBankId(
    userType: any,
    bankId: any,
    transactionType: any
  ): Observable<ICharge> {
    const api = this.configService.getEndpointFor(
      `${this.url}/transaction-feature/featureCode/${userType}/${bankId}/${transactionType}`
    );
    return this.http.get<ICharge>(api);
  }

  getGroupByFeatureCode(featureCode: any): Observable<any> {
    const api = this.configService.getEndpointFor(
      `${this.url}/group/featureCodeGroupList/${featureCode}`
    );
    return this.http.get<any>(api);
  }

  getFeaturesByUserType(userType: any): Observable<any> {
    const api = this.configService.getEndpointFor(
      `${this.url}/transaction-feature/list?userType=${userType}`
    );
    return this.http.get<any>(api);
  }
}
