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
import { ConfirmationService } from 'primeng/api';

@Component({
    selector: 'app-cog-schedule-service',
    templateUrl: './cog-schedule-service.component.html',
    styleUrls: ['./cog-schedule-service.component.scss'],
    standalone: false
})
export class CogScheduleServiceComponent {

  queryModel: ICogFilter = new ICogFilter(0, 10);
  totalSize: number = 0; 
  cogScheduleServiceList: any[] = [];
  userType = 1;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  date: any = '';
  featuresList: any[]=[];
  deleteMessage:any;
  displayData: any;
  remarksDetails: any;
  runningStatus=[
    { value: 0, name: 'Stopped' },
    { value: 1, name: 'Running' }
  ];
  status = [
    { value: true, name: 'Active' },
    { value: false, name: 'Inactive' }
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private cogService: CogService,
    protected confirmationService: ConfirmationService,
  ) { }

  ngOnInit(): void {
    // this.fetchCogProcessHistory();
    this.getDropDown();
    this.activatedRoute.params
      .subscribe({
        next: (params: any) => {          
          this.queryModel = new ICogFilter(0, 10);
          this.fetchCogScheduleServiceList();
        },
        error: err => console.log(err)
      });
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  getRunningStatus(value: any) {
    return this.runningStatus.find(el => el.value === value)?.name;
  }

  getStatus(value: any) {
    return this.status.find(el => el.value === value)?.name;
  }

  fetchCogScheduleServiceList() {
    this.cogService.cogScheduleServiceList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.body.data.currentPage;
        this.queryModel.pageSize = res.body.data.pageSize;
        this.totalSize = res.body.data.totalItems;

        this.cogScheduleServiceList = [...res.body.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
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

  getDate(date: any) {
    return `${date}`.replace('T', ' ').split('.')[0];
  }

  loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.fetchCogScheduleServiceList();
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
      this.fetchCogScheduleServiceList();
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.queryModel = new ICogFilter(0, 10);
    this.fetchCogScheduleServiceList();
  }

  protected delete(data: any) {
    console.log("999999");
    this.remarksDetails =" Delete Config Schedule ";
    this.displayData = JSON.stringify(data);
    this.cogService.deleteSchedule(data.featureCode, data, this.displayData, this.remarksDetails).subscribe({
      next:(res:any) =>{
        console.log(res);
        
        this.deleteMessage = res;

      }
    })

    // this.confirmationService.confirm({
    //     message: 'Are you sure that you want to delete this schedule?',   
    //     header: 'Delete Schedule', 
    //     icon: 'pi pi-exclamation-triangle',
    //     rejectButtonStyleClass: 'confirm-dialog__reject',
    //     acceptButtonStyleClass: 'confirm-dialog__accept',
    //     accept: () => {
    //       // this.cogService.deleteSchedule(data.featureCode, data, this.displayData, this.remarksDetails).subscribe({
    //       //   next:(res:any) =>{
    //       //     console.log(res);
              
    //       //     this.deleteMessage = res;
      
    //       //   }
    //       // })
          
    //       this.alertService.showSuccessMessage();
    //     },
      
    //     reject: () => {
    //       this.alertService.showWarningMessage();
    //       console.log("66666666");
          
    //     }
    // });
   
  }
}
