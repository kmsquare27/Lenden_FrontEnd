import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { TransactionFilter } from './transaction-monitor.models';
export class ITransactionDashboardFilter {
  fromDate?: any | null;
  toDate?: any | null;
}

@Injectable({
  providedIn: 'root'
})
export class TransactionService {

  private url = 'user/transaction/history';
  constructor(private http: HttpClient, private commonService: CommonService, private configService: ApplicationConfigService) { }

  getTransactionList(query: TransactionFilter) {
    // Build query params excluding pageNumber
    const queryParams: any = { ...query };
    delete queryParams.pageNumber;

    // Clean up empty strings and null values - convert to undefined so they're excluded from query string
    Object.keys(queryParams).forEach(key => {
      const value = queryParams[key];
      if (value === null || value === '' || value === undefined) {
        delete queryParams[key];
      }
    });

    // Include pageSize if it exists
    if (queryParams.pageSize) {
      queryParams.pageSize = queryParams.pageSize;
    }

    // Only include cursor if it exists and is not null
    if (!queryParams.cursor) {
      delete queryParams.cursor;
    }

    // Add forward parameter (default true for next cursor)
    if (queryParams.forward === undefined || queryParams.forward === null) {
      queryParams.forward = true;
    }

    const queryStr = this.commonService.toQueryString(queryParams);
    const api = this.configService.getEndpointFor('report/dynamic-pagination/transaction/history/admin/all', '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`);
  }

  dashboard(query: ITransactionDashboardFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/summary`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`);
  }

  getTransactionDetails(referenceNo: any) {
    const api = this.configService.getEndpointFor(`${this.url}/${referenceNo}`, '/api/', 'v1/');
    return this.http.get(api);
  }

  exportTransactionHistory(queryModel?: TransactionFilter) {
    const queryStr = this.commonService.toQueryString(queryModel);
    const api = this.configService.getEndpointFor(`${this.url}/export`, '/api/', 'v1/');
    return this.http.get(`${api}?${queryStr}`, { responseType: 'arraybuffer' });
  }
}
