import {HttpClient} from '@angular/common/http';
import {Injectable} from '@angular/core';
import {ApplicationConfigService} from 'src/app/core/config/application-config.service';
import {TempRequestService} from 'src/app/core/services/temp-request.service';
import {CommonService} from 'src/app/shared/services/common.service';
import {JournalFilter} from "./journal.model";
import {Observable} from "rxjs";
import {ActionTypeEnum} from "../../shared/Entity/action-type.enum";
import {FeatureCodeEnum} from "../../shared/Entity/feature-code.enum";

@Injectable({
  providedIn: 'root'
})
export class JournalService {

  resourceUrl: any;
  requestUrl: any

  constructor(
    protected http: HttpClient,
    protected commonService: CommonService,
    protected applicationConfigService: ApplicationConfigService,
    protected tempRequestService: TempRequestService,
  ) {
    this.resourceUrl = this.applicationConfigService.getEndpointFor('admin/journal-entry');
    this.requestUrl = this.applicationConfigService.getRequestUrlFor('admin/journal-entry');
  }

  getJournalEntries(query?: JournalFilter) {
    const options: any = this.commonService.toQueryString(query);
    return this.http.get(`${this.resourceUrl}/all?${options}`);
  }

  createJournalEntries(data: any, displayData: any, remarksDetails: any): Observable<any> {
    const payload = {
      data,
      displayData,
      remarksDetails,
      url: `${this.requestUrl}/create`,
      actionType: ActionTypeEnum.POST,
      featureCode: FeatureCodeEnum.CREATE_JOURNAL_ENTRY,
      remarks: FeatureCodeEnum.CREATE_JOURNAL_ENTRY
    }
    return this.tempRequestService.makeRequest(payload);

  }

  findJournalDetails(id: any) {
    const resourceUrl = this.applicationConfigService.getEndpointFor(`core/admin/journal-entry/${id}`);
    return this.http.get<any>(`${resourceUrl}`, { observe: 'response' });
  }
  exportJournalEntries(query:any) {
    const options: any = this.commonService.toQueryString(query) ?? '';
    return this.http.get(`${this.resourceUrl}/all/export?${options}`, { responseType: 'arraybuffer' });
  }


}
