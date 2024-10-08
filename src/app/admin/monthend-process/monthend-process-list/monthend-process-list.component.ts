import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { LazyLoadEvent } from 'primeng/api';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ITEMS_PER_PAGE } from 'src/app/config/pagination.constants';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { IMonthendProcessFilter } from '../monthend-process.model';
import { MonthendProcessService } from '../monthend-process.service';
import { getStartAndEndDateOfMonth } from 'src/app/shared/common/start-and-end-date';
import { DialogService, DynamicDialogRef } from 'primeng/dynamicdialog';
import { MonthendProcessDetailsComponent } from '../monthend-process-details/monthend-process-details.component';

@Component({
  selector: 'app-monthend-process-list',
  templateUrl: './monthend-process-list.component.html',
  styleUrls: ['./monthend-process-list.component.scss']
})
export class MonthendProcessListComponent {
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
  currentDate: any = new Date();// getStartAndEndDateOfMonth();
  endDate: any = new Date();
  maxToDate: any = new Date();
  month: any = new Date();
  payload: any;

  constructor(
    public router: Router,
    public dialogService: DialogService,
    private monthendProcessService: MonthendProcessService
  ) { }

  ngOnInit() { 
    this.month = this.currentDate.setMonth(this.currentDate.getMonth());
    this.getList()
  }

  protected getList() {
    this.monthendProcessList = [];
    const month = new Date(this.month);
    const startDate = (getStartAndEndDateOfMonth(month.getFullYear(), month.getMonth()).startDate || this.currentDate.startDate).toISOString().split('T')[0] || '';
    const endDate = (getStartAndEndDateOfMonth(month.getFullYear(), month.getMonth()).endDate || this.currentDate.endDate).toISOString().split('T')[0] || '';
    this.payload = {
      startDate,
      endDate,
      viewOnly: true
    }

    this.monthendProcessService.query(this.payload)
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.monthendProcessList = [...res.body.data];
          console.log(this.monthendProcessList);
        },
        error: (err: any) => {
          console.log(err);
        }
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
    })
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel.startDate || this.queryModel.endDate) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.getList();
    }
    op.toggle(event);
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.queryModel = new IMonthendProcessFilter(0, 10);
    this.getList();
    op.toggle(event);
  }
}
