import { Component, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import {CbsReportService} from "../../cbs-report.service";
import { IEmoneyReportFilter } from '../../cbs-report-response.model';
import { CommonService } from 'src/app/shared/services/common.service';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { TableLazyLoadEvent } from 'primeng/table';
import saveAs from 'file-saver';
import { EmoneyUploadedDocumentDetailsComponent } from '../../../emoney/emoney-uploaded-document-details/emoney-uploaded-document-details.component'
import { OverlayPanel } from 'primeng/overlaypanel';
import { formatNumberWithFourDecimals } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-emoney-report-list',
    templateUrl: './emoney-report-list.component.html',
    styleUrls: ['./emoney-report-list.component.scss'],
    providers: [DialogService],
    standalone: false
})
export class EmoneyReportListComponent {
  @ViewChild('dataTable2') dataTable2: any;
  queryModel: IEmoneyReportFilter = new IEmoneyReportFilter(0, -1);
  totalSize: number = 100;
  emoneyReportList: any[] = [];
  fileName: any = '';
  hasData: any = false;
  totalRequest: any;
  totalApproved: any;
  totalPending: any
  totalRejected: any;
  dataTable: any;
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  ref: DynamicDialogRef | any;

  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  
  status = [
    { value: 1, name: 'Pending' },
    { value: 2, name: 'Checker Approved' },
    { value: 3, name: 'Checker Rejected' },
    { value: 4, name: 'Approver Approved' },
    { value: 5, name: 'Approver Rejected' },
  ];
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  startDate = this.changeDateFormat(this.queryModel.fromDate);
  endDate: any;
  showEndDate: boolean = false;

  rowsPerPageOptions = [10, 20, 30, 50, 100];
  first = 0;
  totalRecords: number = 0;
  rows: number = 10;
  listDataTemp: any[] = [];

  constructor(private cbsReportService: CbsReportService, private router: Router, private alertService: AlertService,
     private commonService: CommonService, public dialogService: DialogService,) { }

  ngOnInit(): void {
    this.getEmoneyReportList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getEmoneyReportList() {
    this.cbsReportService.getEmoneyReportDetails(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.emoneyResponseDto.currentPage;
        this.queryModel.pageSize = res.body.data.emoneyResponseDto.pageSize;
        this.totalSize = res.body.data.emoneyResponseDto.totalItems;
        this.emoneyReportList = res.body.data.emoneyResponseDto.data;
        this.listDataTemp = res.body.data.emoneyResponseDto.data;
        this.totalRequest = res.body.data.totalRequest
        this.totalApproved = res.body.data.totalApproved
        this.totalPending = res.body.data.totalPending
        this.totalRejected = res.body.data.totalRejected
        this.dataTable = [
          {totalRequest: this.totalRequest,
          totalApproved: this.totalApproved,
          totalPending: this.totalPending,
          totalRejected: this.totalRejected}
        ]
      
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  onLazyLoad(event: any) {
    const startIndex = event.first;
    const endIndex = startIndex + event.rows;
    if (this.emoneyReportList) {
      this.emoneyReportList = this.listDataTemp.slice(startIndex, endIndex);
      this.rows = event.rows;
    }
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    if((this.queryModel.fromDate && this.queryModel.toDate) || (!this.queryModel.fromDate && !this.queryModel.toDate)){
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = -1;
      this.getEmoneyReportList();
      op.hide();
      if(this.dataTable2) {
        this.dataTable2.reset();
      }
    }

    this.startDate = this.changeDateFormat(this.queryModel.fromDate);
    if(this.queryModel.fromDate != this.queryModel.toDate) {
      this.showEndDate = true;
      this.endDate = this.changeDateFormat(this.queryModel.toDate);
    } else {
      this.showEndDate = false;
    }

  }

  exportReport() {
    const model = this.queryModel;
    model.pageNumber = 0;
    model.pageSize = -1;
    this.cbsReportService.reportMerchant(model)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          this.queryModel.pageSize = -1;
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.responseMessage, err.responseCode);
        },
      });
  }

  downloadFile(res: any) {
    const fileName = 'Emoney-Report';
    const blob = new Blob([res], { type: 'application/vnd.ms.excel' });
    const file = new File([blob], fileName + '.xlsx', { type: 'application/vnd.ms.excel' });
    saveAs(file);
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new IEmoneyReportFilter(0, 10);
    this.getEmoneyReportList();
    if(this.dataTable2) {
      this.dataTable2.reset();
    }
    op.hide();
  }

  getStatus(value: any) {
    return this.status.find((el) => el.value === value)?.name;
  }

  protected showDetails(data: any) {
    this.ref = this.dialogService.open(EmoneyUploadedDocumentDetailsComponent, {
      data,
      header: "Uploaded Documents",
      width: '70%',
      maximizable: true
    });
}

changeDateFormat(inputDate: any) {
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const parts = inputDate.split('-');
  
  const year = parts[0];
  const month = parseInt(parts[1], 10) - 1;
  const day = parts[2];

  const monthName = months[month];
  
  return `${day} ${monthName}, ${year}`;
}

}
