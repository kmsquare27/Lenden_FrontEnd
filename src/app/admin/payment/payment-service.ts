import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { QueryModel } from 'src/app/shared/common/query.model';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';

@Injectable({
    providedIn: 'root'
  })

export class PaymentService {
    protected resourceUrl: string = '';
    protected requestUrl: string = '';
    protected billCategoryEndpoint: string = '';
    protected billCategoryUrl: string = '';
    protected billProviderEndpoint: string = '';
    protected billProviderUrl: string = '';

    constructor(
        protected http: HttpClient,
        protected commonService: CommonService,
        protected tempRequestService: TempRequestService,
        protected applicationConfigService: ApplicationConfigService
    ) {
        this.resourceUrl = this.applicationConfigService.getEndpointFor('payment');
        this.requestUrl = this.applicationConfigService.getRequestUrlFor('payment');
        this.billCategoryEndpoint = `${this.resourceUrl}/bill-category`;
        this.billCategoryUrl = `${this.requestUrl}/bill-category`;
        this.billProviderEndpoint = `${this.resourceUrl}/common/biller`;
        this.billProviderUrl = `${this.requestUrl}/common/biller`;
    }


    getBillerList(query:any): Observable<any> {
        // const queryStr = this.commonService.toQueryString(query);
        const queryStr = this.commonService.toQueryString(query);
        const api = `${this.resourceUrl}/common/billers`;
        return this.http.get(`${api}?${queryStr}`);
        // return this.http.get<any>(`${this.resourceUrl}/common/billers`);
      }
    
    createBiller(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
        data,
        displayData,
        remarksDetails,
        url: `${this.billProviderUrl}/create`,
        actionType: ActionTypeEnum.POST,
        featureCode: FeatureCodeEnum.ADD_BILLER_FEATURE,
        remarks: FeatureCodeEnum.ADD_BILLER_FEATURE
    }
    return this.tempRequestService.makeRequest(payload);
    }

    editBiller(billerCode:string, data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
        data,
        displayData,
        remarksDetails,
        url: `${this.billProviderUrl}/edit/${billerCode}`,
        actionType: ActionTypeEnum.POST,
        featureCode: FeatureCodeEnum.EDIT_BILLER_FEATURE,
        remarks: FeatureCodeEnum.EDIT_BILLER_FEATURE
    }
    return this.tempRequestService.makeRequest(payload);
    }

    getBillerDetails(billerCode: any): Observable<any> {
    return this.http.get(`${this.billProviderEndpoint}/${billerCode}`);
    }

    //biler category
    getBillerCategoryList(query: QueryModel): Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
    return this.http.get(`${this.billCategoryEndpoint}/all?${queryStr}`);
    }

    getBillerCategoryDropDown(): Observable<any> {
    return this.http.get(`${this.billCategoryEndpoint}/parent`);
    }

    createBillerCategory(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
        data,
        displayData,
        remarksDetails,
        url: `${this.billCategoryUrl}/add`,
        actionType: ActionTypeEnum.POST,
        featureCode: FeatureCodeEnum.ADD_BILLER_CATEGORY,
        remarks: FeatureCodeEnum.ADD_BILLER_CATEGORY
    }
    return this.tempRequestService.makeRequest(payload);
    }

    editBillerCategory(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
        data,
        displayData,
        remarksDetails,
        url: `${this.billCategoryUrl}/edit`,
        actionType: ActionTypeEnum.POST,
        featureCode: FeatureCodeEnum.EDIT_BILLER_CATEGORY,
        remarks: FeatureCodeEnum.EDIT_BILLER_CATEGORY
    }
    return this.tempRequestService.makeRequest(payload);
    }

    getBillerCategoryDetails(id: any): Observable<any> {
    return this.http.get(`${this.billCategoryEndpoint}/details/${id}`);
    }
}
