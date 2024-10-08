import { QueryModel } from "src/app/shared/common/query.model";

export interface ILanguage {
  id: any;
  name: string;
  code: string;
  flag: string;
  languageVersion: string;
  backgroundImage: string;
}

export type NewLanguage = Omit<ILanguage, 'id'> & { id: null };

export class ILanguageFilter extends QueryModel {
  userType?: any;
  name?: boolean | any;
  fromDate?: any | null;
  toDate?: any | null;
}
