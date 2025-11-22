import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { DynamicDialogRef, DialogService } from 'primeng/dynamicdialog';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { getStartAndEndDateOfMonth } from 'src/app/shared/common/start-and-end-date';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MonthendProcessDetailsComponent } from '../monthend-process-details/monthend-process-details.component';
import { MonthendProcessService } from '../monthend-process.service';

@Component({
    selector: 'app-monthend-process-execute',
    templateUrl: './monthend-process-execute.component.html',
    styleUrls: ['./monthend-process-execute.component.scss'],
    standalone: false
})
export class MonthendProcessExecuteComponent {
  queryModel: any; //IMonthendProcessFilter = new IMonthendProcessFilter(0, 10);
  monthendProcessList: any[] = [];
  isLoading = false;

  predicate = 'id';
  ascending = true;

  itemsPerPage = ITEMS_PER_PAGE;
  totalItems = 0;
  page = 1;
  ref: DynamicDialogRef | any;
  totalSize = 0;
  startDate: any = getStartAndEndDateOfMonth();
  endDate: any = new Date();
  maxToDate: any = new Date();
  month: any;
  payload: any;

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private alertService: AlertService,
    private monthendProcessService: MonthendProcessService
  ) {}

  ngOnInit() {}

  protected getList() {
    this.monthendProcessList = [];
    const month = new Date(this.month);
    const startDate =
      getStartAndEndDateOfMonth(month.getFullYear(), month.getMonth())
        .startDate.toISOString()
        .split('T')[0] || '';
    const endDate =
      getStartAndEndDateOfMonth(month.getFullYear(), month.getMonth())
        .endDate.toISOString()
        .split('T')[0] || '';
    this.payload = {
      startDate,
      endDate,
      viewOnly: false,
    };

    this.monthendProcessService.query(this.payload).subscribe({
      next: (res: any) => {
        this.monthendProcessList = [...res.body.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }
  protected execute() {
    const remarksDetails =
      'Month Closing from ' +
      this.payload.startDate +
      ' to ' +
      this.payload.endDate;
    const displayData: any = [];
    this.monthendProcessList.map((mp: any) => {
      const data = {
        name: mp.glAccountName,
        amount: mp.totalTransactionAmount,
        type: mp.transactionType,
      };
      displayData.push(data);
    });
    this.monthendProcessService
      .execute(this.payload, JSON.stringify(displayData), remarksDetails)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  showDetails(data: any) {
    this.ref = this.dialogService.open(MonthendProcessDetailsComponent, {
      data,
      header: data.glAccountName,
      width: '70%',
      maximizable: true,
    });

    this.ref.onClose.subscribe((data: any) => {
      this.getList();
    });
  }
}
