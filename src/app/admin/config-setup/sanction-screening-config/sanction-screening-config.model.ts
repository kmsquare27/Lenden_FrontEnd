import { QueryModel } from 'src/app/shared/common/query.model';

export interface ISanctionScreeningConfig {
  id?: number;
  version?: string;
  apiKey?: string;
  sourceApplication?: string;
  defaultNationality?: string;
  defaultMatchingPct?: number;
  isActive?: boolean;
  description?: string;
  createdDate?: Date;
}

export class ISanctionScreeningConfigFilter extends QueryModel {
  version?: string;
  sourceApplication?: string;
  isActive?: boolean;
}
