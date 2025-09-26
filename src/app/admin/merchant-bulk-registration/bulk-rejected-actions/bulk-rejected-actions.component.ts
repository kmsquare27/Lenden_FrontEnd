import { Component, ViewChild, Output, EventEmitter} from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantBulkRegistrationService } from '../merchant-bulk-registration.service';
import { IMerchantBatchInfo } from '../merchant-bulk-registration.models';
import { CommonService } from 'src/app/shared/services/common.service';
import { Calendar } from 'primeng/calendar';
import { TableLazyLoadEvent } from 'primeng/table';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';

@Component({
    selector: 'app-bulk-rejected-actions',
    templateUrl: './bulk-rejected-actions.component.html',
    styleUrls: ['./bulk-rejected-actions.component.scss'],
    standalone: false
})
export class BulkRejectedActionsComponent {
  queryModel: IMerchantBatchInfo = new IMerchantBatchInfo(0, 10);
  hasData: any = false;
  totalSize: number = 100;
  merchantList: any[] = [];
  fileName: any = '';
  filteredMerchantList: any[] = [];
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  @ViewChild('primeCalendar') calendar!: Calendar;
  
  status = [
    { value: 1, name: 'INITIATE' },
    { value: 2, name: 'PENDING' },
    { value: 3, name: 'MAKER APPROVED' },
    { value: 4, name: 'MAKER CANCELLED' },
    { value: 5, name: 'CHECKER APPROVED' },
    { value: 6, name: 'CHECKER REJECT' },
  ];
  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;

  constructor(private merchantService: MerchantBulkRegistrationService, private router: Router, private alertService: AlertService, private commonService: CommonService) { }

  ngOnInit(): void {
    this.fetchMerchantList();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toRejectedDate);
    this.minToDate = new Date(this.queryModel.fromRejectedDate);
  }

  setDay() {
    const today = new Date();
    this.queryModel.fromRejectedDate = this.formatDate(today);
    this.queryModel.toRejectedDate = this.formatDate(today);
    this.calendar.overlayVisible = false;
  }

  setDays(count: number) {
    const currentDate = new Date();
    const startDate = new Date(
      currentDate.getTime() - count * 24 * 60 * 60 * 1000
    );
    this.queryModel.fromRejectedDate = this.formatDate(startDate);
    this.queryModel.toRejectedDate = this.formatDate(currentDate);
    this.calendar.overlayVisible = false;
  }

  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    return `${year}-${month}-${day}`;
  }

  reset() {
    this.queryModel.fromRejectedDate = null;
    this.queryModel.toRejectedDate = null;
    this.calendar.overlayVisible = false;
  }

  @Output() calendarClick = new EventEmitter<void>();

  calendarClicked(event: Event): void {
    // Emit the event to prevent the filter dialogue from closing
    this.calendarClick.emit();
    event.stopPropagation();
  }

  protected fetchMerchantList() {
    this.merchantService.getRejectedMerchantBatchFileDetails(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;
        this.merchantList = [...res.data.data];
        if(this.merchantList.length > 0 && !this.hasData) this.hasData = true;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = {...this.commonService.getPaginationQuery(event, this.queryModel)};
    this.fetchMerchantList();
  }

  protected onFilter(op: any, event: any) {
    this.queryModel.fromCreatedDate = this.queryModel.fromDate;
    this.queryModel.toCreatedDate = this.queryModel.toDate;
    if (this.queryModel.fromCreatedDate && this.queryModel.toCreatedDate) {
      this.queryModel.fromCreatedDate = new Date(this.queryModel.fromCreatedDate);
      this.queryModel.toCreatedDate = new Date(this.queryModel.toCreatedDate);

      this.queryModel.fromCreatedDate = this.queryModel.fromCreatedDate ? this.queryModel.fromCreatedDate.toISOString().split('T')[0] : '';
      this.queryModel.toCreatedDate = this.queryModel.toCreatedDate ? this.queryModel.toCreatedDate.toISOString().split('T')[0] : '';
    }

    if((this.queryModel.fromDate && this.queryModel.toDate) || (!this.queryModel.fromDate && !this.queryModel.toDate)){
        this.fetchMerchantList();
        op.toggle(event);
    }
  }

  protected onReset(op: any, event: any) {
    this.queryModel = new IMerchantBatchInfo(0, 10);
    op.toggle(event);
    this.fetchMerchantList()
  }
}


