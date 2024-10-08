export class MenuInfo {
  id?: number;
  title?: string;
  type?: string;
  priority?: number;
  hasDependency?: boolean;
  childMenus: any[] = [];
  options?: any[] = [];
  optionInfos?: any[] = [];
  telcoChargeConfigurations: any = {};
}
export class MenuInfoEdit{
  id?: number;
  title?: string;
  type?: string;
  priority?: number;
  hasDependency?: boolean;
  childMenus: any[] = [];
  options?: any[] = [];
  optionInfos?: any[] = [];
  telcoChargeConfigurations: any = {};
}
