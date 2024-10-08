import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TransactionPurposeFilter } from './transaction-purpose.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

@Injectable({
  providedIn: 'root'
})
export class TransactionPurposeService {

  private url = "meta/transaction-purpose";
  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService,
    private commonService: CommonService,
    private tempRequestService: TempRequestService,
  ) { }


  getTransactionPurposeList(query: TransactionPurposeFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.applicationConfigService.getEndpointFor(`${this.url}/all`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`);
  }

  create(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/meta/transaction-purpose/create',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_TRANSACTION_PURPOSE,
      remarks: 'ADD_TRANSACTION_PURPOSE'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  edit(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: '/api/v1/meta/transaction-purpose/edit',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_TRANSACTION_PURPOSE,
      remarks: 'EDIT_TRANSACTION_PURPOSE'
    }
    return this.tempRequestService.makeRequest(payload);
  }

  details(id: any) {
    const api = this.applicationConfigService.getEndpointFor(`${this.url}/details/${id}`, '/api/', 'v1/');
    return this.http.get(`${api}`);
  }
}
