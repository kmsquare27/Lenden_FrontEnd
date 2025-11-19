import * as _ from 'lodash';
import { environment } from 'src/environments/environment';

export const FALLBACK_IMAGE_URL = 'assets/images/placeholder.png'; // Path to your placeholder image
export const MOBILE_NUM_REGEX = new RegExp(/^01(3|4|5|6|7|8|9)[0-9]{8}$/);
export const EMAIL_PATTERN = new RegExp(
  /^(?:[\w\!\#\$\%\&\'\*\+\-\/\=\?\^\`\{\|\}\~]+\.)*[\w\!\#\$\%\&\'\*\+\-\/\=\?\^\`\{\|\}\~]+@(?:(?:(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-](?!\.)){0,61}[a-zA-Z0-9]?\.)+[a-zA-Z0-9](?:[a-zA-Z0-9\-](?!$)){0,61}[a-zA-Z0-9]?)|(?:\[(?:(?:[01]?\d{1,2}|2[0-4]\d|25[0-5])\.){3}(?:[01]?\d{1,2}|2[0-4]\d|25[0-5])\]))$/
);

export const BANK_OPERATION_TYPE = [
  // {code: 101, name:"Add Money"},
  // {code: 102, name: "Send Money"},
  { code: 103, name: 'Add & send money from bank' },
];
export const TRANSACTION_STATUS = [
  { value: 'Transaction Successful', label: 'Transaction Successful' },
  { value: 'Transaction Reversed', label: 'Transaction Reversed' },
  { value: 'Transaction Pending', label: 'Transaction Pending' },
  { value: 'Transaction Failed', label: 'Transaction Failed' },
];

export const EMONEY_STATUS = [
  { value: '1', label: 'Pending' },
  { value: '2', label: 'Checker Approved' },
  { value: '3', label: 'Checker Rejected' },
  { value: '4', label: 'Approved' },
  { value: '5', label: 'Rejected' },
  { value: '6', label: 'Failed' },
];

export const EMONEY_STATUS_STYLE: Record<string, string> = {
  '1': 'bg-yellow-100 text-yellow-800',
  '2': 'bg-blue-100 text-blue-800',
  '3': 'bg-red-100 text-red-800',
  '4': 'bg-green-100 text-green-800',
  '5': 'bg-red-100 text-red-800',
  '6': 'bg-red-100 text-red-800',
};

export const USER_TYPE_LIST = [
  { value: '1', label: 'Customer' },
  { value: '2', label: 'Merchant' },
  { value: '3', label: 'Agent' },
  { value: '4', label: 'Distributor' },
  { value: '5', label: 'Dsr' },
  { value: '8', label: 'Retail Merchant' },
];

export function getUserTypeLabel(value: string | number): string {
  return (
    USER_TYPE_LIST.find((type) => type.value === String(value))?.label ?? ''
  );
}

export enum UserType {
  CUSTOMER = 1,
  MERCHANT = 2,
  AGENT = 3,
  DISTRIBUTOR = 4,
  DSR = 5,
  SELF = 6,
  ADMIN = 7,
  RETAIL_MERCHANT = 8,
  All = -1,
}

export const IMAGE_BASE_URL = environment.imageBaseUrl;
export const BASE_URL = environment.baseUrl;

export const USER_STATUS = [
  { value: 1, label: 'ACTIVE' },
  { value: 2, label: 'PASSWORD NEED TO RESET' },
  { value: 3, label: 'ACCOUNT RESTRICTED' },
  { value: 4, label: 'ACCOUNT TEMPORARY BLOCKED' },
  { value: 5, label: 'ACCOUNT CLOSED' },
  { value: 6, label: 'PASSWORD EXPIRED' },
  { value: 7, label: 'BASIC CUSTOMER' },
  { value: 8, label: 'UNAUTHORIZED CUSTOMER' },
  { value: 9, label: 'CUSTOMER PIN Customer' },
  { value: 10, label: 'Unauthorized customer force password change' },
  { value: 11, label: 'Device binding needed' },
  { value: 12, label: 'Customer Password Pin Reset' },
];

export enum AccountStatus {
  ACTIVE = 1,
  FORCE_PASSWORD_CHANGED = 2,
  ACCOUNT_RESTRICTED = 3,
  ACCOUNT_TEMPORARY_BLOCK = 4,
  ACCOUNT_CLOSED = 5,
  PASSWORD_EXPIRED = 6,
  BASIC_USER = 7,
  UNAUTHORIZED_USER = 8,
  USER_PIN_NOT_SET = 9,
  UNAUTHORIZED_USER_FORCE_PASSWORD_CHANGE = 10,
  DEVICE_BINDING = 11,
  FORGOT_PASSWORD = 12,
  ACCOUNT_LOCKED_FOR_PASSWORD_CHANGE = 13,
  PIN_CHANGE_REQUIRED = 14,
}

export const formatDate = (today: any) => {
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

type NonNullableObject<T> = {
  [K in keyof T]: T[K] extends object
    ? NonNullableObject<T[K]>
    : Exclude<T[K], null | undefined>;
};

export function removeNullAndUndefined<T extends object>(
  obj: T
): NonNullableObject<T> {
  return _.omitBy(
    _.mapValues(obj, (value: any) => {
      if (_.isObject(value) && !_.isArray(value)) {
        return removeNullAndUndefined(value);
      }
      return value;
    }),
    (value: any) => _.isNull(value) || _.isUndefined(value)
  ) as NonNullableObject<T>;
}

export const LOCALE_LIST = [
  { value: 'en', label: 'English' },
  { value: 'bn', label: 'Bangla' },
];

export function formatNumberWithFourDecimalsWithoutPadding(
  value: string | number
): string {
  if (
    _.isNil(value) ||
    _.isNaN(Number(value)) ||
    _.isEmpty(value.toString().trim())
  )
    return '';
  const num = Number(value);
  const [intPart, decPart] = num.toFixed(4).split('.');
  if (_.toNumber(decPart) === 0) return intPart;
  const trimmedDec = decPart.replace(/0+$/, '');
  return trimmedDec ? `${intPart}.${trimmedDec}` : intPart;
}

// export function formatNumberWithFourDecimals(value: string | number): string {
//   if (
//     _.isNil(value) ||
//     _.isNaN(Number(value)) ||
//     _.isEmpty(value.toString().trim())
//   )
//     return '';

//   const num = Number(value);

//   if (Number.isInteger(num)) {
//     return num.toString();
//   }

//   return num.toFixed(4);
// }

export const formatNumberWithFourDecimals = (
  value: number | string
): string => {
  if (
    _.isNil(value) ||
    _.isNaN(Number(value)) ||
    _.isEmpty(value.toString().trim())
  )
    return '';
  if (value === null || value === undefined) return '0.0000';

  const num = typeof value === 'string' ? parseFloat(value) : value;

  if (isNaN(num)) return '0.0000';
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  });
};

export enum LogoutErrorCode {
  SessionTimeout = 'ER10000', // Session timeout
  SESSION_TIMEOUT = 'GE1000',
  SESSION_TIMEOUT_IN_REDIS = 'GE1001',
  TOKEN_MISS_MATCH_IN_REDIS = 'GE1002',
  AUTH_HEADER_MISSING = 'GE1003',
  AUTH_HEADER_MISS_MATCH = 'GE1004',
  INVALID_AUTH_TOKEN = 'GE1005',
  UNAUTHORIZED_RESOURCE_ACCESS = 'GE4001',
  GATEWAY_ERROR = 'GE4022',
}

export const LOGOUT_ERROR_CODES = [
  LogoutErrorCode.SessionTimeout,
  LogoutErrorCode.SESSION_TIMEOUT,
  LogoutErrorCode.SESSION_TIMEOUT_IN_REDIS,
  LogoutErrorCode.TOKEN_MISS_MATCH_IN_REDIS,
  LogoutErrorCode.AUTH_HEADER_MISSING,
  LogoutErrorCode.AUTH_HEADER_MISS_MATCH,
  LogoutErrorCode.INVALID_AUTH_TOKEN,
  LogoutErrorCode.UNAUTHORIZED_RESOURCE_ACCESS,
  LogoutErrorCode.GATEWAY_ERROR,
];

export const KYC_STATUS = [
  { value: 1, label: 'BASIC', code: 'KYC_NOT_SUBMITTED' },
  { value: 2, label: 'INTERMEDIATE', code: 'KYC_SUBMITTED' },
  { value: 3, label: 'GRADUATE', code: 'KYC_APPROVED' },
  { value: 4, label: 'REJECTED', code: 'KYC_REJECTED' },
];

export enum KYCStatus {
  KYC_NOT_SUBMITTED = 1,
  KYC_SUBMITTED = 2,
  KYC_APPROVED = 3,
  KYC_REJECTED = 4,
  KYC_REVERTED = 5,
}

export enum KycStatusString {
  KYC_SUBMITTED = 'KYC_SUBMITTED',
  KYC_APPROVED = 'KYC_APPROVED',
  KYC_REJECTED = 'KYC_REJECTED',
  KYC_REVERTED = 'KYC_REVERTED',
}

export const getUserTypesAsOptions = (filterOut: UserType[] = []) => {
  return Object.keys(UserType)
    .filter((key) => isNaN(Number(key)) && key !== 'All')
    .filter(
      (key) => !filterOut.includes(UserType[key as keyof typeof UserType])
    )
    .map((key) => ({
      label: key.replace('_', ' '),
      value: UserType[key as keyof typeof UserType],
    }));
};

export const getOnlyStatusList = (noCheckerMakerFailed?: boolean) => {
  if (noCheckerMakerFailed) {
    return EMONEY_STATUS.filter(
      (status) =>
        status.value !== '2' && status.value !== '3' && status.value !== '6'
    ).map((status) => ({
      label: status.label,
      value: Number(status.value),
    }));
  }

  return EMONEY_STATUS.map((status) => ({
    label: status.label,
    value: Number(status.value),
  }));
};
