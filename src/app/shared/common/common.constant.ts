export const MOBILE_NUM_REGEX = new RegExp(/^01(3|4|5|6|7|8|9)[0-9]{8}$/);
export const EMAIL_PATTERN = new RegExp(
  /^(?:[\w\!\#\$\%\&\'\*\+\-\/\=\?\^\`\{\|\}\~]+\.)*[\w\!\#\$\%\&\'\*\+\-\/\=\?\^\`\{\|\}\~]+@(?:(?:(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-](?!\.)){0,61}[a-zA-Z0-9]?\.)+[a-zA-Z0-9](?:[a-zA-Z0-9\-](?!$)){0,61}[a-zA-Z0-9]?)|(?:\[(?:(?:[01]?\d{1,2}|2[0-4]\d|25[0-5])\.){3}(?:[01]?\d{1,2}|2[0-4]\d|25[0-5])\]))$/
);


export const BANK_OPERATION_TYPE = [
  // {code: 101, name:"Add Money"},
  // {code: 102, name: "Send Money"},
  { code: 103, name: "Add & send money from bank" },
]

export const TRANSACTION_STATUS = [
  { value: 'Transaction Initiated', label: "Transaction Initiated" },
  { value: 'Transaction Successful', label: "Transaction Successful" },
  { value: 'Transaction Pending', label: "Transaction Pending" },
  { value: 'Transaction Failed', label: "Transaction Failed" },
];

export const EMONEY_STATUS = [
  { value: '1', label: "Pending" },
  { value: '2', label: "Approved by Checker" },
  { value: '3', label: "Rejected by Checker" },
  { value: '4', label: "Approved by Approver" },
  { value: '5', label: "Rejected by Approver" },
  { value: '6', label: "Transaction Failed" },
]



export enum UserType {
  CUSTOMER = 1,
  MERCHANT = 2,
  AGENT = 3,
  DISTRIBUTOR = 4,
  DSR = 5,
  SELF = 6,
  ADMIN = 7,
}


export const IMAGE_BASE_URL = 'https://alpha-api.telecash.finance';