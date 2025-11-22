import { Component, OnInit } from '@angular/core';
import {
  IRequestHistory,
  RequestHistoryFilter,
} from '../debit-card-operations-request-status.model';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import saveAs from 'file-saver';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';

@Component({
    selector: 'app-debit-card-operations-request-status-list',
    templateUrl: './debit-card-operations-request-status-list.component.html',
    styleUrls: ['./debit-card-operations-request-status-list.component.css'],
    standalone: false
})
export class DebitCardOperationsRequestStatusListComponent implements OnInit {
  requestHistoryList: IRequestHistory[] = [];
  cardNetworkList: string[] = [];
  cardTypeList: string[] = [];
  queryModel: RequestHistoryFilter = new RequestHistoryFilter(0, 10);
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  totalSize: any;
  searchTerm: string = '';

  constructor(
    private debitCardOperationService: DebitCardOpeartionsService,
    private commonService: CommonService,
    private router: Router
  ) {}
  ngOnInit() {
    this.getDropDowns();
  }

  private getDropDowns() {
    forkJoin({
      cardNetworkListResponse: this.debitCardOperationService
        .getCardNetworkList()
        .pipe(catchError((error) => of(error))),
      cardTypeResponse: this.debitCardOperationService
        .getCardTypeList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.cardNetworkList = [...res.cardNetworkListResponse?.data];
      this.cardTypeList = [...res.cardTypeResponse?.data];
    });
  }

  protected getRequestHistoryList() {
    this.debitCardOperationService
      .getRequestHistoryList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.requestHistoryList = [...res?.data?.data];
        },
        error: (err: any) => {
          console.log(err);
        },
      });
  }

  redirectToRequestHistory(requestId: number | string): void {
    this.router.navigate([
      '/admin/debit-card-operations/request-history-list',
      requestId,
    ]);
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getRequestHistoryList();
  }

  onFilter(op: OverlayPanel, event: Event) {
    this.queryModel.fromDate = this.queryModel?.fromDate
      ? this.commonService
          .getUTCDate(this.queryModel.fromDate)
          .toISOString()
          .split('T')[0]
      : null;
    this.queryModel.toDate = this.queryModel?.toDate
      ? this.commonService
          .getUTCDate(this.queryModel.toDate)
          .toISOString()
          .split('T')[0]
      : null;

    if (
      this.queryModel.userIdentity ||
      this.queryModel.fromDate ||
      this.queryModel.toDate ||
      this.queryModel.cardType ||
      this.queryModel.cardNetworkType ||
      this.queryModel.name
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getRequestHistoryList();
    }
    op.hide();
  }

  onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new RequestHistoryFilter(0, 10);
    this.getRequestHistoryList();
    op.hide();
  }

  onExport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
  }

  downloadFile(res: any) {
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], 'Request History Report' + '.xlsx', {
      type: 'application/vnd.ms.excel',
    });
    saveAs(file);
  }

  applyFilterOnKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.applyFilter();
    }
  }

  applyFilter() {
    if (this.searchTerm) {
      this.requestHistoryList = this.requestHistoryList.filter((item) =>
        this.matchSearchTerm(item, this.searchTerm)
      );
    }
    else{
      this.getRequestHistoryList();
    }
  }

  matchSearchTerm(item: any, term: string): boolean {
    const valuesArray = Object.values(item).map(value => value?.toString().toLowerCase());
    return valuesArray.some(value => value?.includes(term.toLowerCase()));
  }
}
