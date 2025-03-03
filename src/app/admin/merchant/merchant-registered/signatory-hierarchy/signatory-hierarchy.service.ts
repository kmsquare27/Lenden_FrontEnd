import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';

@Injectable({
  providedIn: 'root'
})
export class SignatoryHierarchyService {

  private url = this.applicationConfigService.getEndpointFor('merchant-bulk-disbursement/hierarchy');
  private requestUrl = this.applicationConfigService.getRequestUrlFor('merchant-bulk-disbursement/hierarchy');
  private requestUrlNew = this.applicationConfigService.getRequestUrlFor('merchant-bulk-disbursement');

  constructor(private http: HttpClient,
    private applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) { }

  getFeatureList(merchantIdentity: any) {
    const url = this.applicationConfigService.getEndpointFor('merchant-bulk-disbursement/all/feature')
    return this.http.get(`${url}`);
  }

  getHierarchyList(merchantIdentity: any) {
    return this.http.get(`${this.url}/list/${merchantIdentity}`);
  }

  updateHierarchyList(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/update`,
      actionType: ActionTypeEnum.POST,
      featureCode: 'UPDATE_SIGNATORY_HIERARCHY',
      remarks: 'UPDATE_SIGNATORY_HIERARCHY'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post(`${this.url}/update`, payload);
  }

  setHierarchyConfig(data: any, displayData: any, remarksDetails: any) {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrlNew}/update/hierarchy-count`,
      actionType: ActionTypeEnum.POST,
      featureCode: 'ADD_SIGNATORY_HIERARCHY',
      remarks: 'ADD_SIGNATORY_HIERARCHY'
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post(`${this.url}/update`, payload);
  }
}
