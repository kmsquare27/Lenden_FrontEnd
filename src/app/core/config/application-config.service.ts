import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import * as http from "node:http";

@Injectable({
  providedIn: 'root',
})
export class ApplicationConfigService {
  private baseUrl = environment.baseUrl;
  // private baseUrl = 'http://103.191.179.211:8001';
  // private port = environment.port;

  getEndpointFor(api: string, prefix = '/api/', version = 'v1/'): string {
    return `${this.baseUrl}${prefix}${version}${api}`;
  }

  getRequestUrlFor(api: string, version = 'v1'): string {
    return `/api/${version}/${api}`;
  }
}
