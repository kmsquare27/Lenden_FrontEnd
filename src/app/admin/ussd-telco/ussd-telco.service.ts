import { Injectable } from '@angular/core';
import {TransactionFilter} from "../transaction/transaction-monitor/transaction-monitor.models";
import { HttpClient } from "@angular/common/http";
import * as http from "http";
import {CommonService} from "../../shared/services/common.service";
import {TelcoReportFilter} from "./ussd-telco.moodel";
import {Observable} from "rxjs";
import {ApplicationConfigService} from "../../core/config/application-config.service";
import {TempRequestService} from "../../core/services/temp-request.service";

@Injectable({
  providedIn: 'root'
})
export class UssdTelcoService {

  constructor(private http: HttpClient,
              private commonService: CommonService,
              private configService: ApplicationConfigService,
              protected tempRequestService: TempRequestService) { }

  // getTelcoReport(query: TelcoReportFilter) {
  //   const queryStr = this.commonService.toQueryString(query);
    // const api = 'http://localhost:8080/api/v1/telco/report';
  //   return this.http.get(`${api}?${queryStr}`);
  // }
  private apiUrl = '/api/v1/telco/report';
  getTelcoReport(filter: TelcoReportFilter): Observable<any> {
    const baseUrl = this.configService.getEndpointFor(
      `telco/report`,
      '/api/',
      'v1/'
    );
    const queryString = filter.toQueryString();
    const fullUrl = `${baseUrl}?${queryString}`;
    return this.http.get(fullUrl);
  }

/*  getTelcoReport(filter: TelcoReportFilter): Observable<any> {

    const queryString = filter.toQueryString();
    const fullUrl = `http://localhost:8080/api/v1/telco/report?${queryString}`;
    return this.http.get(fullUrl);
  }*/
  exportTelcoReport(filter: TelcoReportFilter): Observable<any> {
    const baseUrl = this.configService.getEndpointFor(
      `telco/report`,
      '/api/',
      'v1/'
    );
    const queryString = filter.toQueryString();
    const fullUrl = `${baseUrl}/export?${queryString}`;
    return this.http.get(fullUrl,{responseType:'arraybuffer'});
  }
}

