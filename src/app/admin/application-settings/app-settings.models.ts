import { QueryModel } from "src/app/shared/common/query.model";

export interface IAppSetting {
    id: number;
    settingName: string;
    settingCode: number;
    settingValue: number;
    description: string;
    dataType: number;
    lastUpdatedDate: string;
    isActive: boolean;
}

export interface IAppSettingDetails {
    id: number;
    settingName: string;
    settingCode: number;
    settingValue: number;
    description: string;
    dataType: number;
    lastUpdatedDate: string;
    isActive: boolean;
    createdBy: string;
    updatedBy: string;
    approvedBy: string;
    createdDate: string;
    updatedDate: string;
    approvedDate: string;
    version: number,
    ddlVersion: string
}




export class AppSettingsFilter extends QueryModel {
    settingName?: string | null;
    settingCode?: number | null;
    isActive?: boolean | null;
}