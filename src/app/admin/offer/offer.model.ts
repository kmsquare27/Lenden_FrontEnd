import { QueryModel } from "src/app/shared/common/query.model";

export interface IOffer {
  id?: string;
  offerName?: string;
  offerCode?: string;
  description?: string;
  offerImage?: string;
  isFlat?: boolean;
  maxUseLimit?: number;
  minTxnAmount?: number;
  maxTxnAmount?: number;
  offerAmount?: number;
  maxOfferAmount?: number;
  offerConditions?: string;
  termsAndConditionsFeatureCode?: string;
  actionCode?: string;
  actionUrl?: string;
  merchantUrl?: string;
  offerStatus?: number,
  startDate?: Date,
}

export class IOfferFilter extends QueryModel {
  offerName?: any | null;
  offerCode?: any | null;
  offerStatus?: any | null;
  actionCode?: any | null;
  showingOrder?: any | null;
  fromDate?: any | null;
  toDate?: any | null;
}
