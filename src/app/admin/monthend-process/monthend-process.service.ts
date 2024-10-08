import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
  providedIn: 'root'
})
export class MonthendProcessService {
  resourceUrl: string;
  requestUrl: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected tempRequestService: TempRequestService,
    protected applicationConfigService: ApplicationConfigService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('admin/month-closing');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('admin/month-closing');
  }

  query(payload?: any): Observable<any> {
    return this.http.post<any>(`${this.resourceUrl}/fetch-data`, payload, { observe: 'response' });
  }

  execute(data: any, displayData: any, remarksDetails: string): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/execute`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EXECUTE_MONTH_CLOSING,
      remarks: FeatureCodeEnum.EXECUTE_MONTH_CLOSING
    }
    return this.tempRequestService.makeRequest(payload);
    // return this.http.post<any>(`${this.resourceUrl}/execute`, data, { observe: 'response' });
  }

}
