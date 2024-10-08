import { QueryModel } from 'src/app/shared/common/query.model';

export class DebitCardDashboardFilter extends QueryModel {
  fromDate?: string | null;
  toDate?: string | null;
  bankName?: string | null;
}