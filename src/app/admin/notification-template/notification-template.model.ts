import { QueryModel } from 'src/app/shared/common/query.model';

export interface INotificationTemplate {}

export class INotificationTemplateFilter extends QueryModel {
  templateType?: any | null;
  templateName?: any | null;
  templateCode?: any | null;
  notificationCode?: any | null;
  isActive?: any | null;
}
export class IPushNotificationFilter extends QueryModel {
  topicName?: string | null;
  userType?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
}
export class IPushNotificationConfigFilter extends QueryModel {
  topicName?: string | null;
  isActive?: boolean | null;
  fromDate?: string | null;
  toDate?: string | null;
}