import { HttpResponse, HttpClient } from '@angular/common/http';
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
  export class FeatureManagementService{
  
    protected resourceUrl : any;
  
    constructor(
      private http: HttpClient,
      private configService: ApplicationConfigService,
      private commonService: CommonService,
      protected tempRequestService: TempRequestService,
    ) {
      this.resourceUrl = this.configService.getEndpointFor('meta/menu-status');
    }

    getMenuList() {
      return this.http.get<any>(`${this.resourceUrl}/visible`, { observe: 'response' });
    }

    getMenuFeatureList(data:any){
      return this.http.get<any>(`${this.resourceUrl}/${data}`, { observe: 'response' });
    }

    updateStatus(data: any, displayData: any, remarksDetails: any) : Observable<any> {
      const payload = {
        data,
        displayData,
        remarksDetails,
        url: '/api/v1/meta/menu-status/update',
        actionType: ActionTypeEnum.POST,
        featureCode: FeatureCodeEnum.UPDATE_FEATURE_STATUS,
        remarks: 'UPDATE_FEATURE_STATUS'
      }
      return this.tempRequestService.makeRequest(payload);
    }

}