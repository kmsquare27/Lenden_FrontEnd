import { Component, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import * as saveAs from 'file-saver';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { catchError, forkJoin, of } from 'rxjs';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { CbsReportService } from '../../cbs-report/cbs-report.service';
import { JournalExport, JournalFilter } from '../journal.model';
import { JournalService } from '../journal.service';

@Component({
  selector: 'app-journal-list',
  templateUrl: './journal-list.component.html',
  styleUrls: ['./journal-list.component.scss'],
})
export class JournalListComponent {
  @ViewChild('dataTable') dataTable: any;
  queryModel: JournalFilter = new JournalFilter(0, 10);
  params: JournalExport = new JournalExport();
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;

  journalList: any[] = [];
  exportList: any[] = [];

  glAccountList: any[] = [];

  itemsPerPage = ITEMS_PER_PAGE;
  totalSize = 0;

  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  maxDate: any;
  minDate: any;

  fromDate: any = new Date();
  toDate: any = new Date();
  reportedDate: any;

  constructor(
    public router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private commonService: CommonService,
    private journalService: JournalService,
    private cbsReportService: CbsReportService
  ) {}

  ngOnInit(): void {
    this.getDropDowns();
    this.getJournalList();
  }

  private getDropDowns() {
    forkJoin({
      glAccount: this.cbsReportService
        .getAllGlAccounts()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.glAccountList = [...res.glAccount.data];
    });
  }

  protected getJournalList() {
    this.journalService.getJournalEntries(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.queryModel.pageNumber = res.data.currentPage;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.journalList = [...res.data.data];
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected loadData(event: LazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getJournalList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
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
      this.queryModel.glAccountId ||
      this.queryModel.transactionId ||
      this.queryModel.fromDate ||
      this.queryModel.toDate
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getJournalList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new JournalFilter(0, 10);
    this.getJournalList();
    op.hide();
  }

  setMinMaxDate() {
    this.maxDate = new Date(this.queryModel.toDate);
    this.minDate = new Date(this.queryModel.fromDate);
  }

  exportJournalReport(op?: OverlayPanel) {
    if (!this.reportedDate) {
      this.alertService.showCommonAlertMessage(
        'Reported date is required',
        'VALIDATION'
      );
      return;
    }

    const dateStr = this.commonService
      .getUTCDate(this.reportedDate)
      .toISOString()
      .split('T')[0];

    this.params.fromDate = dateStr;
    this.params.toDate = dateStr;

    this.journalService.exportJournalEntries(this.params).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          op?.hide();
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  onExportReset(op: OverlayPanel, event: Event) {
    this.params = new JournalExport();
    this.reportedDate = null;
    op.hide();
  }
}
