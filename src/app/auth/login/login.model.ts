export class Login {
  constructor(
    public userIdentity: string,
    public password: string,
    public rememberMe?: boolean,
  ) { }
}
