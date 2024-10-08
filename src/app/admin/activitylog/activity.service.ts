import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ApplicationConfigService } from 'src/app/core/config/application-config.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ActivityFilter } from './activity.model';

@Injectable({
  providedIn: 'root'
})
export class ActivityService {
  private url = 'admin';

  constructor(private http: HttpClient, private commonService: CommonService, private configService: ApplicationConfigService) { }

  getActivityList(query: ActivityFilter) {
    const queryStr = this.commonService.toQueryString(query);
    const api = this.configService.getEndpointFor(`${this.url}/activity-log`, '/api/', 'v1/');

    return this.http.get(`${api}?${queryStr}`);
  }

  getFeatureDropDown() {
    const api = this.configService.getEndpointFor(`${this.url}/activity-type`, '/api/', 'v1/');
    return this.http.get(api);
  }
}
