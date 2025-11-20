export class IGlAccount {
  id?: any;
  name?: string;
  glCode?: string;
  disabled?: boolean;
  manualEntriesAllowed?: boolean;
  nameDecorated?: string;
  type?: {
    id?: number;
    code?: string;
    value?: string;
  };
  usage?: {
    id?: number;
    code?: string;
    value?: string;
  };
  tagId?: {
    id?: number;
    active?: boolean;
    mandatory?: boolean;
  };
  parentId: any;
  description: any;
}

import { QueryModel } from 'src/app/shared/common/query.model';

export class GlAccountFilter extends QueryModel {
  name?: string | null;
  glCode?: string | null;
}

export class GlAccountEditPayload {
  id?: number | null = null;
  name?: string | null = null;
  glCode?: string | null = null;
  disabled?: boolean | null = null;
  manualEntriesAllowed?: boolean | null = null;
  type: number | null = null;
  usage: boolean | null = null;
  parentId: number | null = null;
  description: any;
}
