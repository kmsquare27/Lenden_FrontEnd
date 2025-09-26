import { QueryModel } from './../../../shared/common/query.model';
import { Component } from '@angular/core';
import { OverlayPanel } from 'primeng/overlaypanel';
import { TableLazyLoadEvent } from 'primeng/table';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { ICogFilter } from '../cog.model';
import { CogService } from '../cog.service';
import saveAs from 'file-saver';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-cog-list',
    templateUrl: './cog-list.component.html',
    styleUrls: ['./cog-list.component.scss'],
    standalone: false
})
export class CogListComponent {
  queryModel: ICogFilter = new ICogFilter(0, 10);
  totalSize: number = 0; 
  cogList: any[] = [];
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
    this.getDropDown();
    this.activatedRoute.params
      .subscribe({
        next: (params: any) => {          
          this.queryModel = new ICogFilter(0, 10);
          this.fetchCogList();
        },
        error: err => console.log(err)
      });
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

  fetchCogList() {
    this.cogService.getCogList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;

        this.cogList = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  getDate(date: any) {
    return `${date}`.replace('T', ' ').split('.')[0];
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.fetchCogList();
  }

  onFilter(op: OverlayPanel, event: any) {
  
    if (this.queryModel?.transactionDate) {
      this.queryModel.transactionDate = new Date(this.queryModel.transactionDate);

      this.queryModel.transactionDate.setDate(this.queryModel.transactionDate.getDate() + 1);
      this.queryModel.transactionDate = this.queryModel.transactionDate ? this.queryModel.transactionDate.toISOString().split('T')[0] : '';

    }
  
    if (
      this.queryModel.featureCode ||  this.queryModel.userIdentity ||
      this.queryModel.transactionDate || this.queryModel.transactionRefNo ||
      this.queryModel.journalEntryRef || this.queryModel.cogJournalEntryRef
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchCogList();
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.queryModel = new ICogFilter(0, 10);
    this.fetchCogList();
  }

  exportReport() {
    this.queryModel.format = 'xlsx';
    this.cogService.exportCogList(this.queryModel)
      .subscribe({
        next: (res: any) => {
          this.downloadFile(res);
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }

  downloadFile(res: any) {
    const fileName = `cogReport ${new Date().toISOString().split('T')[0]}`;
    const blob = new Blob([res], { type: 'application/xlsx' });
    const file = new File([blob], fileName + '.xlsx', { type: 'application/xlsx' });
    saveAs(file);
  }
}


