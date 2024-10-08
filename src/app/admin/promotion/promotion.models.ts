import { QueryModel } from 'src/app/shared/common/query.model';

export interface IPromotionBanner {
  id: number;
  bannerTitle: string;
  description: string;
  bannerImage?: string | any;
  actionCode: string;
  actionUrl: string;
  merchantUrl: string;
  bannerLocation: string;
  promotionalBannerCategory: string;
  isActive: boolean | any;
  schedulerType: number;
  frequencyType: number;
  frequencyRate: number;
  frequencyDays: string[];
  startDate: string;
  endDate: string;
  userType: string;
  createdBy: string;
  createdDate: string;
  showingOrder: number;
  linkedFeatureCode: string;
  linkedUrl: string;
  isNeededPushNotification?: boolean | any;
  imageOnly?: boolean | any;
}

export class PromotionBannerFilter extends QueryModel {
  toDate?: any | null;
  fromDate?: any | null;
  isActive?: boolean | null;
  bannerLocation?: string | null;
  bannerTitle?: string | null;
  actionCode?: string | null;
}

export class BannerPayload {
  id: number | null = null;
  bannerTitle: string | null = null;
  description: string | null = null;
  bannerImage: string | null = null;
  actionCode: string | null = null;
  actionUrl: string | null = null;
  merchantUrl: string | null = null;
  bannerLocation: string | null = null;
  promotionalBannerCategory: string | null = null;
  isActive: boolean | null = true;
  startDate: string | null = null;
  endDate: string | null = null;
  showingOrder: number = 1;
  isNeededPushNotification?: boolean | any;
}

export interface notificationInfoResponse {
  notificationTypeCode: number;
  notificationTypeValue: string;
}

export interface linkedFeatureResponse {
  featureName: string;
  featureCode: string;
} 
