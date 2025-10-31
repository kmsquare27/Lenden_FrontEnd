import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { DynamicDialogService } from 'src/app/shared/services/dynamic-dialog.service';
import {
  IMakerCheckerRequest,
  IMakerCheckerRequestFilter,
} from '../maker-checker-request';
import { MakerCheckerRequestDetailsComponent } from '../maker-checker-request-details/maker-checker-request-details.component';
import { RemarksDetailsComponent } from '../remarks-details/remarks-details.component';
import { Popover } from 'primeng/popover';
import { addDays, isAfter } from 'date-fns';

@Component({
  selector: 'app-maker-checker-reject-list',
  templateUrl: './maker-checker-reject-list.component.html',
  styleUrls: ['./maker-checker-reject-list.component.scss'],
  providers: [DynamicDialogRef],
  standalone: false,
})
export class MakerCheckerRejectListComponent {
  queryModel: IMakerCheckerRequestFilter = new IMakerCheckerRequestFilter(
    0,
    10
  );
  requestList: IMakerCheckerRequest[] | any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  // page = 1;
  totalSize = 0;

  status = [
    { name: 'Active', value: 'true' },
    { name: 'Inactive', value: 'false' },
  ];
  ref: DynamicDialogRef | any;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;

  constructor(
    public router: Router,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private tempRequestService: TempRequestService,
    public dynamicDialogService: DynamicDialogService
  ) {}

  ngOnInit(): void {}

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.tempRequestService.queryRejectList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.requestList = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  setMaxToDate(event?: any) {
    const value = this.queryModel.fromDate;
    if (event) {
      this.queryModel.toDate = null;
    }

    if (!value) {
      return;
    }

    if (isAfter(value, new Date())) {
      this.queryModel.toDate = new Date();
    }

    this.maxToDate = new Date();
    this.minToDate = new Date(value);
  }

  resetCalenders() {
    this.queryModel.fromDate = null;
    this.queryModel.toDate = null;
    this.maxToDate = new Date();
    this.minToDate = new Date();
  }

  setDays(dayCount: number) {
    const today = new Date();
    const startDate = addDays(today, -dayCount);
    this.queryModel.fromDate = startDate;
    this.queryModel.toDate = today;
    this.setMaxToDate();
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {
      ...this.commonService.getPaginationQuery(event, this.queryModel),
    };
    this.getList();
  }

  protected onFilter(op: Popover, event: Event) {
    if (this.queryModel.fromDate || this.queryModel.toDate) {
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
      this.queryModel.featureCode ||
      this.queryModel.createdBy ||
      this.queryModel.fromDate ||
      this.queryModel.toDate
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
      op.hide();
    }
  }

  protected onReset(op: Popover, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IMakerCheckerRequestFilter(0, 10);
    this.getList();
    op.hide();
  }

  show(content: string) {
    this.ref = this.dynamicDialogService.open(RemarksDetailsComponent, {
      data: {
        remarks: content,
      },
      header: 'Remarks',
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
    });
  }

  showDetails(details: any) {
    let parseObj = JSON.parse(details.displayData);
    if (parseObj?.startDate) {
      parseObj.startDate = this.convertTo12HourFormat(parseObj.startDate);
    }
    if (parseObj?.endDate) {
      parseObj.endDate = this.convertTo12HourFormat(parseObj.endDate);
    }
    details.displayData = JSON.stringify(parseObj);
    let data = details;

    const isMobile = window.innerWidth <= 768; // Common mobile breakpoint

    this.ref = this.dynamicDialogService.open(
      MakerCheckerRequestDetailsComponent,
      {
        data: {
          ...details,
          fromShowDetails: true,
        },
        header: details.featureCode,
        // width: isMobile ? '70%' : '40%',
        // Global defaults (closable, dismissableMask, maximizable) applied automatically
      }
    );
  }

  convertTo12HourFormat(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    if (isNaN(date.getTime())) return '';
    // Use toLocaleString for 12-hour format fallback
    return date.toLocaleString('en-US', { hour12: true });
  }
}
