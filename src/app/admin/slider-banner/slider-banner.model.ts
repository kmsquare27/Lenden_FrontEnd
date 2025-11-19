import { QueryModel } from 'src/app/shared/common/query.model';

export class ISliderBanner extends QueryModel {
  fromDate: any;
  toDate: any;

  // Filter properties
  bannerTitle?: string;
  isActive?: boolean;
  userType?: number;
  linkedFeatureCode?: string;
  bgColorCode?: string;
}

export class ISliderBannerForm {
  id?: number | null = null;
  bannerTitle?: string | null = null;
  bannerImage?: string | any;
  startDate?: string | any;
  endDate?: string | any;
  schedulerType?: number | any;
  platformType?: number | any;
  bannerOrder?: number | any;
  isActive?: boolean | any;
  bannerUrl?: string | any;
  linkedFeatureCode?: string | any;
  bgColorCode?: string | any;
}

export interface linkedFeatureResponse {
  featureName: string;
  featureCode: string;
}
