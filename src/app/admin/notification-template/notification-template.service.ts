import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ActionTypeEnum } from 'src/app/shared/Entity/action-type.enum';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IPushNotificationConfigFilter,
  IPushNotificationFilter,
} from './notification-template.model';

@Injectable({
  providedIn: 'root',
})
export class NotificationTemplateService {
  resourceUrl: string;
  requestUrl: string;
  SMShistory: string;
  SMShistoryExport: string;

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService
  ) {
    this.resourceUrl =
      this.applicationConfigService.getEndpointFor('notification/admin');
    this.requestUrl =
      this.applicationConfigService.getRequestUrlFor('notification/admin');
    this.SMShistory = this.applicationConfigService.getEndpointFor(
      'notification/sms-history-report/search'
    );
    this.SMShistoryExport = this.applicationConfigService.getEndpointFor(
      'notification/sms-history-report/download-xlsx'
    );
  }

  find(id: any, templateType?: any): Observable<any> {
    const options = { templateType, id };
    return this.http.get<any>(
      `${this.resourceUrl}/single?templateType=${templateType}&id=${id}`,
      { observe: 'response' }
    );
  }

  query(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any[]>(`${this.resourceUrl}?${options}`, {
      observe: 'response',
    });
  }

  create(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_NOTIFICATION_TEMPLATE,
      remarks: FeatureCodeEnum.ADD_NOTIFICATION_TEMPLATE,
    };
    return this.tempRequestService.makeRequest(payload);
  }

  update(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.EDIT_NOTIFICATION_TEMPLATE,
      remarks: FeatureCodeEnum.EDIT_NOTIFICATION_TEMPLATE,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  getNotificationTemplateList(query: IPushNotificationFilter): Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'notification/push-notification/push/list'
    );
    return this.http.get(`${resourceUrl}?${queryStr}`);
  }
  getTopicDropdown({ userType }: { userType: string }): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'notification/push-notification/topic/dropdown/list'
    );
    return this.http.get(`${resourceUrl}/${userType}`);
  }

  createPushNotification(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/notification/push-notification/bulk`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_NOTIFICATION_TEMPLATE,
      remarks: FeatureCodeEnum.ADD_NOTIFICATION_TEMPLATE,
    };
    return this.tempRequestService.makeRequest(payload);
  }
  getDetailsPushNotification(id: any): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'notification/push-notification/details'
    );
    return this.http.get(`${resourceUrl}/${id}`);
  }
  getPushNotificationConfigList(
    query: IPushNotificationConfigFilter
  ): Observable<any> {
    const queryStr = this.commonService.toQueryString(query);
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'notification/push-notification/topic-config/list'
    );
    return this.http.get(`${resourceUrl}?${queryStr}`);
  }
  getPushNotificationConfigDetails(id: any): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'notification/push-notification/topic-detail'
    );
    return this.http.get(`${resourceUrl}/${id}`);
  }
  createPushNotificationConfig(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/notification/push-notification/topic`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_PUSH_NOTIFICATION_CONFIG,
      remarks: FeatureCodeEnum.ADD_PUSH_NOTIFICATION_CONFIG,
    };

    console.log('payload', payload);
    return this.tempRequestService.makeRequest(payload);
  }
  updatePushNotificationConfig(
    data: any,
    displayData: any,
    remarksDetails: any
  ): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `/api/v1/notification/push-notification/topic`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_PUSH_NOTIFICATION_CONFIG,
      remarks: FeatureCodeEnum.EDIT_PUSH_NOTIFICATION_CONFIG,
    };
    console.log('payload', payload);
    return this.tempRequestService.makeRequest(payload);
  }

  getSMSHistory(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get<any>(`${this.SMShistory}?${options}`);
  }

  exportSMSHistory(query?: any): Observable<any> {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get(`${this.SMShistoryExport}?${options}`, {
      responseType: 'blob',
    });
  }

  getActiveNotificationTypes(): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'notification/configuration/notification-types/active'
    );
    return this.http.get<any>(resourceUrl);
  }
  getNotificationConfigList(query?: any): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'notification/configuration/search'
    );
    const queryStr: string = this.commonService.toQueryString(query) ?? '';
    const url = queryStr ? `${resourceUrl}?${queryStr}` : resourceUrl;
    return this.http.get<any>(url);
  }
  getNotificationConfigById(id: number): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      `notification/configuration/${id}`
    );
    return this.http.get<any>(resourceUrl);
  }
  getUserTypes(): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'meta/public/user-types'
    );
    return this.http.get<any>(resourceUrl);
  }

  saveNotificationConfig(data: any, displayData: any): Observable<any> {
    const payload = {
      data,
      displayData,
      url: `/api/v1/notification/configuration`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.ADD_NOTIFICATION_CONFIG,
      remarks: 'Create New Notification Configurion',
    };

    return this.tempRequestService.makeRequest(payload);
  }
  updateNotificationConfig(data: any, displayData: any): Observable<any> {
    const payload = {
      data,
      displayData,
      url: `/api/v1/notification/configuration/update`,
      actionType: ActionTypeEnum.PUT,
      featureCode: FeatureCodeEnum.EDIT_NOTIFICATION_CONFIG,
      remarks: 'Update Notification Configurion',
    };

    return this.tempRequestService.makeRequest(payload);
  }

  getDynamicReport(reportCode: string): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      'report/dynamic-report/list'
    );
    return this.http.get(`${resourceUrl}?reportCode=${reportCode}`);
  }

  resendSMS(requestId: string): Observable<any> {
    const resourceUrl = this.applicationConfigService.getEndpointFor(
      `notification/sms-history-report/resend?requestId=${requestId}`
    );
    return this.http.post(resourceUrl, {});
  }
}
