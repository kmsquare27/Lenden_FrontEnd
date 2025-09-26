import { Component, OnInit } from '@angular/core';
import {
  IUNSanctionedUser,
  IUNSanctionedUserFilter,
} from '../un-sanction.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { UnSanctionService } from '../un-sanction.service';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
    selector: 'app-un-sanction-list',
    templateUrl: './un-sanction-list.component.html',
    styleUrls: ['./un-sanction-list.component.scss'],
    standalone: false
})
export class UnSanctionListComponent implements OnInit {
  unSanctions: IUNSanctionedUser[] | any[] = [];
  queryModel: IUNSanctionedUserFilter = new IUNSanctionedUserFilter(0, 10);

  totalSize = 0;

  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(
    protected commonService: CommonService,
    protected unSanctionService: UnSanctionService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    // Set current month's start and end dates
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(
      today.getFullYear(),
      today.getMonth() + 1,
      0
    );

    // Format dates as YYYY-MM-DD
    this.queryModel.fromDate = this.formatDate(firstDayOfMonth);
    this.queryModel.toDate = this.formatDate(lastDayOfMonth);

    // Load initial data
    this.getList();
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }

  protected getList() {
    this.unSanctionService.query(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.unSanctions = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.fromDate && this.queryModel.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate
        ? this.queryModel.fromDate.toISOString().split('T')[0]
        : '';
      this.queryModel.toDate = this.queryModel.toDate
        ? this.queryModel.toDate.toISOString().split('T')[0]
        : '';
    }

    if (
      this.queryModel.nid ||
      this.queryModel.phoneNumber ||
      this.queryModel.status ||
      (this.queryModel.fromDate && this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IUNSanctionedUserFilter(0, 10);
    this.getList();
    op.hide();
  }
}
