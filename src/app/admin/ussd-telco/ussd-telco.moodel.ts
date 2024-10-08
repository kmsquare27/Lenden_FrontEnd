
export class TelcoReportDetails {
  revenueSession?: number;
  nonRevenueSession?: number;
  freeSession?: number;
  totalSession?: number;

  constructor(data: any) {
    Object.assign(this, data);
  }
}

export class TelcoReport {
  operatorName?: string;
  telcoReportDetails: TelcoReportDetails[];

  constructor(data: any) {
    this.telcoReportDetails = data.telcoReportDetails.map((details: any) => new TelcoReportDetails(details));
    Object.assign(this, data);
  }
}
export class TelcoReportFilter {
  fromDate?: any | null;
  toDate?: any | null;
  operator?: string | null;
  constructor(data: Partial<TelcoReportFilter> = {}) {
    this.fromDate = data.fromDate || this.getDefaultFromDate();
    this.toDate = data.toDate || this.getDefaultToDate();
    this.operator = data.operator ?? null;
  }

  private getDefaultFromDate(): string {
    const defaultFromDate = new Date(new Date().setMonth(new Date().getMonth() - 1));
    return this.formatDate(defaultFromDate);
  }

  private getDefaultToDate(): string {
    const defaultToDate = new Date();
    return this.formatDate(defaultToDate);
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  toQueryString(): string {
    const params = new URLSearchParams();

    if (this.fromDate) {
      params.set('fromDate', this.fromDate);
    }

    if (this.toDate) {
      params.set('toDate', this.toDate);
    }

    params.set('operator', this.operator ?? '');
    return params.toString();
  }
}
