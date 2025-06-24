import moment from 'moment';
import { QueryModel } from 'src/app/shared/common/query.model';

export interface CbsColumnHeader {
  columnName: string;
  columnType: string;
  columnDisplayType: string;
  columnNullable: boolean;
  columnPrimaryKey: boolean;
}

export interface CbsReportRow {
  row: string[];
}

export interface CbsReportResponse {
  responseCode: string;
  responseMessage: string;
  data: {
    columnHeaders: CbsColumnHeader[];
    data: CbsReportRow[];
  };
}
export class IBalanceSheet extends QueryModel {
  endDate?: any;
}
export class IGeneralLedger extends QueryModel {
  endDate?: any;
  glAccountId?: any;
  startDate?: any;
}
export class IIncomeStatement extends QueryModel {
  endDate?: any;
  startDate?: any;
}
export class ITrailBalance extends QueryModel {
  endDate?: any;
  startDate?: any;
}

export class IEmoneyReportFilter extends QueryModel {
  fromDate?: any = formatDate(new Date());
  toDate?: any = this.fromDate;
  status?: any;
}

function formatDate(today: any) {
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getLastMonthDates() {
  const today = new Date();
  const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

  return {
    startDate: formatDate(lastMonth),
    endDate: formatDate(lastMonthEnd),
  };
}

export class IRitReportFilter extends QueryModel {
  month?: any;
}

export class ITcsReportFilter {
  month?: any;
}
export interface ITcsReportFilterDate {
  year: number | null;
  month: string | null;
}
export class IEodReportFilter {
  year?: any;
  month?: any;
}

export class IStatisticalDashboard {
  fromDate?: any = moment().subtract(1, 'day').format('YYYY-MM-DD');
  toDate?: any = moment().format('YYYY-MM-DD');
}
