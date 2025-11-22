import { Component } from '@angular/core';
import { QueryModel } from './../../../shared/common/query.model';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICogFilter } from '../cog.model';
import { CogService } from '../cog.service';
import saveAs from 'file-saver';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-cog-process-history',
    templateUrl: './cog-process-history.component.html',
    styleUrls: ['./cog-process-history.component.scss'],
    standalone: false
})
export class CogProcessHistoryComponent {

  queryModel: ICogFilter = new ICogFilter(0, 10);
  totalSize: number = 0; 
  cogProcessHistoryList: any[] = [];
  userType = 1;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  date: any = '';
  featuresList: any[]=[];

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private cogService: CogService,
  ) { }

  ngOnInit(): void {
    // this.fetchCogProcessHistory();
    this.activatedRoute.params
      .subscribe({
        next: (params: any) => {          
          this.queryModel = new ICogFilter(0, 10);
          this.fetchCogProcessHistory();
        },
        error: err => console.log(err)
      });
      this.getDropDown();
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  getDropDown(){
    this.cogService.cogScheduleServiceList(this.queryModel).subscribe({
      next: (res: any) => {
        this.featuresList =  [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  fetchCogProcessHistory() {
    this.cogService.cogProcessHistoryList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;

        this.cogProcessHistoryList = [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  getDate(date: any) {
    // return `${date}`.replace('T', ' ').split('.')[0];
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
    };
    const parsedDate = new Date(date);
    const formattedDate = parsedDate.toLocaleString('en-US', options);
    return formattedDate;

  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.fetchCogProcessHistory();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }
  
    if (
      this.queryModel.featureCode ||
      (this.queryModel.fromDate &&
      this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchCogProcessHistory();
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.queryModel = new ICogFilter(0, 10);
    this.fetchCogProcessHistory();
  }

}
