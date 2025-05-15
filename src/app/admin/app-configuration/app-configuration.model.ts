export interface AppConfig {
    id?: number;
    createdDate?: Date;
    platform?: string;
    userType?: number;
    forceUpdateVersion?: string;
    blacklistVersion?: string;
    forceUpdateEnabled?: boolean;
    message?: string;
    link?: string;
    requestAuthKey?: string;
    isServiceAvailable?: boolean;
    deviceBindingEnabled?: boolean;
    notificationMessageBn?: string;
    notificationMessageEn?: string;
    blackListed?: boolean;
    hiddenFeatureVersion?: string;
    hiddenFeatureStatus?: boolean;
    isActive?: boolean;
}