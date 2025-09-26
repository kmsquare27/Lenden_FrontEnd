import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core'; // Import OnInit
import { Router } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  IMakerCheckerRequest,
  IMakerCheckerRequestFilter,
} from '../maker-checker-request';
import { MakerCheckerRequestDetailsComponent } from '../maker-checker-request-details/maker-checker-request-details.component';
import { RemarksDetailsComponent } from '../remarks-details/remarks-details.component';

@Component({
    selector: 'app-maker-checker-approved-list',
    templateUrl: './maker-checker-approved-list.component.html',
    styleUrls: ['./maker-checker-approved-list.component.scss'],
    providers: [DialogService, DynamicDialogRef],
    standalone: false
})
export class MakerCheckerApprovedListComponent implements OnInit {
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
    public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private tempRequestService: TempRequestService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {}
  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {
    this.tempRequestService.queryApprovedList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.requestList = [...res.data.data];
      },
      error: (err: any) => {
        console.log(err);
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
      this.queryModel.featureCode ||
      this.queryModel.createdBy ||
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
    this.queryModel = new IMakerCheckerRequestFilter(0, 10);
    this.getList();
    op.hide();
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

    this.ref = this.dialogService.open(MakerCheckerRequestDetailsComponent, {
      data: {
        ...details,
        fromShowDetails: true,
      },
      header: details.featureCode,
      width: isMobile ? '70%' : '40%',
      maximizable: true,
    });

    // this.ref.onClose.subscribe((data: any) => {
    //   this.getList();
    // });
  }

  ngOnDestroy() {
    if (this.ref) {
      this.ref.close();
    }
  }

  convertTo12HourFormat(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    if (isNaN(date.getTime())) return '';
    const formattedDate = this.datePipe.transform(
      date,
      'yyyy-MM-dd hh:mm:ss a'
    );
    return formattedDate ?? '';
  }
  show(content: string) {
    this.ref = this.dialogService.open(RemarksDetailsComponent, {
      data: {
        remarks: content,
      },
      header: 'Remarks',
      width: '60%',
      contentStyle: { overflow: 'auto' },
      baseZIndex: 10000,
      maximizable: true,
    });
  }
}
