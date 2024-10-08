import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from '../config/application-config.service';

@Injectable({
  providedIn: 'root'
})
export class FileService {

  resourceUrl: string;

  constructor(
    protected http: HttpClient,
    protected applicationConfigService: ApplicationConfigService
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('file-server');
  }

  public(data: FormData) {
    return this.http.post(`${this.resourceUrl}/public/common/file/upload`, data, { observe: 'response' })
  }

  merchant(data: FormData, userIdentity: string) {
    return this.http.post(`${this.resourceUrl}/merchant/upload/${userIdentity}`, data, { observe: 'response' })
  }

  customer(data: FormData, userIdentity: string) {
    return this.http.post(`${this.resourceUrl}/customer/upload/${userIdentity}`, data, { observe: 'response' })
  }

}
