import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IMessageConfig } from './message-config-model';

@Injectable({
  providedIn: 'root',
})
export class MessageConfigService {
  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService
  ) { }
  
  getMessageConfig(params: IMessageConfig = {}) {
    const { locale, key, value } = params;

    const queryParams = Object.entries({ locale, key, value })
      .filter(([_, val]) => typeof val === 'string' && val.trim().length > 0)
      .map(
        ([key, value]) =>
          `${key}=${encodeURIComponent((value as string).trim())}`
      )
      .join('&');

    const baseUrl = this.applicationConfigService.getEndpointFor(
      'meta/locale-message/all'
    );
    const url = queryParams ? `${baseUrl}?${queryParams}` : baseUrl;

    return this.http.get(url);
  }

  createMessageConfig(
    locale: string,
    messages: { key: string; value: string }[]
  ) {
    const body = { locale, messages };
    return this.http.post(
      `${this.applicationConfigService.getEndpointFor(
        'meta/locale-message/update'
      )}`,
      body
    );
  }

  getSyncMessageConfig() {
    return this.http.get(
      `${this.applicationConfigService.getEndpointFor(
        'meta/locale-message/sync'
      )}`
    );
  }
}
