import { IRole } from "../admin/role/role.model";

export class Account {
  constructor(
    public username: string,
    public active: boolean,
    public roleList: IRole[],
    public email: string,
    public fullName: string | null,
    public phoneNo?: string | null
  ) {}
}