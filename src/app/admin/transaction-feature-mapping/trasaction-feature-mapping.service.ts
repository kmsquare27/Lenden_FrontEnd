import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';

@Injectable({
  providedIn: 'root',
})
export class TrasactionFeatureMappingService {
  protected listUrl: string;
  protected getSingle: string;
  constructor(
    private applicationService: ApplicationConfigService,
    private http: HttpClient,
    private temprequestService: TempRequestService
  ) {
    this.listUrl = this.applicationService.getEndpointFor(
      'merchant-bulk-disbursement/bulk-disbursement/get-mappings'
    );
    this.getSingle = this.applicationService.getEndpointFor(
      'merchant-bulk-disbursement/bulk-disbursement'
    );
  }

  getTransactionFeatureMappings(payload: any) {
    return this.http.post<any>(this.listUrl, payload);
  }
  createMapping(data: any): Observable<any> {
    const payload = {
      data: data,
      displayData: JSON.stringify(data),
      remarksDetails: 'New data has been created',
      url: '/api/v1/merchant-bulk-disbursement/bulk-disbursement',
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_MAPPING,
      remarks: 'ADD_MAPPING',
    };

    return this.temprequestService.makeRequest(payload);
  }

  getMappingById(id: string): Observable<any> {
    return this.http.get(`${this.getSingle}/${id}`);
  }

  updateMapping(id: string, data: any): Observable<any> {
    const payload = {
      data: {
        ...data,
        id: id, // Include the ID in the data for update
      },
      displayData: JSON.stringify(data),
      remarksDetails: `Mapping with ID ${id} has been updated`,
      url: '/api/v1/merchant-bulk-disbursement/bulk-disbursement',
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.UPDATE_MAPPING,
      remarks: 'UPDATE_MAPPING',
    };

    return this.temprequestService.makeRequest(payload);
  }
}
