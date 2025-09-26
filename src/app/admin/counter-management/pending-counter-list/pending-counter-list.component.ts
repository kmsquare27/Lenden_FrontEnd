import { Component } from '@angular/core';
import { ICounterFilter } from '../counter-management.model';
import { Router } from '@angular/router';
import { ConfirmationService,  } from 'primeng/api'; import { TableLazyLoadEvent } from 'primeng/table';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CounterService } from '../counter-management.service';


@Component({
    selector: 'app-pending-counter-list',
    templateUrl: './pending-counter-list.component.html',
    styleUrls: ['./pending-counter-list.component.scss'],
    standalone: false
})
export class PendingCounterListComponent {
  queryModel: ICounterFilter = new ICounterFilter(0, 10);
  requestList: any[] = [];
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
  approveComments = '';
  rejectComments = '';
  currentRequestData: any;
  fromDate: string | null = null;
  toDate: string | null = null;
  applyButtonDisabled: boolean = false;

  constructor(
    public router: Router,
    // public dialogService: DialogService,
    private alertService: AlertService,
    private commonService: CommonService,
    private confirmationService: ConfirmationService,
    private counterService: CounterService
  ) { }

  ngOnInit(): void { }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  protected getList() {    
    this.counterService.pendingCounter(this.queryModel)
      .subscribe({
        next: (res: any) => {     
          console.log(res.data.data);
               
          this.queryModel.pageNumber = res.data.currentPage-1;
          this.queryModel.pageSize = res.data.pageSize;
          this.totalSize = res.data.totalItems;
          this.requestList = [...res.data.data];
        },
        error: (err: any) => {
          console.log(err);
        }
      });
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.getList();
  }

  onDateSelected() {
    if ((this.queryModel.fromDate && !this.queryModel.toDate) || (!this.queryModel.fromDate && this.queryModel.toDate)) {
      this.applyButtonDisabled = true;
    } 
    else {
      this.applyButtonDisabled = false;
    }
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    if (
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
    this.queryModel = new ICounterFilter(0, 10);
    this.getList();
    op.hide();
  }

  closeCommentForm(op:OverlayPanel, event:any) {
    op.toggle(event);
  }

  updateStatus(id: any, status: any) {
    console.log(id);
    const payload = {
      id,
      status,
    }
    const type = status === 1 ? 'Approve' : 'Reject';
    this.confirmationService.confirm({
      message: `Are you sure that you want to ${type}?`,
      header: 'Update Status',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: status === 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass: status !== 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.counterService.counterApproveReject(payload)
          .subscribe({
            next: (res:any) => {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
              // this.queryModel.pageNumber = 0;
              this.getList();
            },
            error: (err:any) => {
              this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
            }
          })
      },
      reject: () => {
        this.alertService.showWarningMessage();
      }
    });
  }

  showInfoForm(op: OverlayPanel, event: Event, request: any) {
    this.currentRequestData = request;
    op.toggle(event);
  }

}
