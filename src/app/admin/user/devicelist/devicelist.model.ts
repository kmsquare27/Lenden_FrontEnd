import { QueryModel } from 'src/app/shared/common/query.model';

export interface IDevice {
  deviceUniqueId: string;
  deviceType: string;
  deviceName: string;
  deviceModel: string;
  appVersion: string;
  deviceIp: string | null;
  lastOnline: string | null;
  appLanguage: string;
  isDeviceBlacklist: boolean;
  deviceOS: string;
  deviceOsVersion: string;
  lastActiveUser: string | null;
}

export class IDeviceFilter extends QueryModel {
  deviceUniqueId?: string | null;
  deviceName?: string | null;
  deviceType?: string | null;
  deviceOS?: string | null;
}
