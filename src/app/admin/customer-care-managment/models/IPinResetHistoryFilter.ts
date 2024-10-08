import { QueryModel } from "src/app/shared/common/query.model";

export class IPinResetHistoryFilter extends QueryModel {
  userIdentity?: any | null;
  passwordChangeBy?: any | null;
  firstName?: any | null;
}
