import { QueryModel } from './../../../shared/common/query.model';
import { Component, OnInit } from '@angular/core';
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
    selector: 'app-cog-config',
    templateUrl: './cog-config.component.html',
    styleUrls: ['./cog-config.component.scss'],
    standalone: false
})
export class CogConfigComponent implements OnInit {
  queryModel: ICogFilter = new ICogFilter(0, 10);
  totalSize: number = 0; 
  cogConfig: any[] = [];
  userType = 1;
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  date: any = '';
  featuresList: any[]=[];
  deleteMessage:any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  selectorFlag = [
    { value: 1, name: 'Percentage' },
    { value: 2, name: 'Flat' },
    { value: 3, name: 'Lower' },
    { value: 4, name: 'Higher' },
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
    this.getDropDown();
    this.activatedRoute.params
      .subscribe({
        next: (params: any) => {          
          this.queryModel = new ICogFilter(0, 10);
          this.fetchCogConfig();
        },
        error: err => console.log(err)
      });
  }

  setMinMaxDate() {
    this.maxFromDate = new Date(this.queryModel.toDate);
    this.minToDate = new Date(this.queryModel.fromDate);
    this.minFromDate = new Date(this.queryModel.fromDate);
  }

  getselectorFlag(value: any) {
    return this.selectorFlag.find(el => el.value === value)?.name;
  }
  getStatus(value: any) {
    return this.status.find(el => el.value === value)?.name;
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

  fetchCogConfig() {
    this.cogService.getCogConfig(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;

        this.cogConfig = [...res.data.data];
        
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
    this.fetchCogConfig();
  }

  onFilter(op: OverlayPanel, event: any) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }
  
    if (
      this.queryModel.featureName || this.queryModel.featureCode ||
      this.queryModel.providerIdentificationName || this.queryModel.providerIdentificationCode ||
      (this.queryModel.fromDate &&
      this.queryModel.toDate)
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchCogConfig();
      op.toggle(event);
    }
  }

  onReset(op: OverlayPanel, event: any) {
    op.toggle(event);
    this.queryModel = new ICogFilter(0, 10);
    this.fetchCogConfig();
  }

  protected delete(data:any) {
    console.log("config delete");
    this.remarksDetails =" Delete Config Request ";
    this.displayData = JSON.stringify(data);

    this.cogService.deleteConfig(data.id, data, this.displayData, this.remarksDetails).subscribe({
      next:(res:any) =>{
        console.log(res);

        this.deleteMessage = res;

      }
    })
    
    this.confirmationService.confirm({
        message: 'Are you sure that you want to delete this schedule?',   
        header: 'Delete Schedule', 
        icon: 'pi pi-exclamation-triangle',
        rejectButtonStyleClass: 'confirm-dialog__reject',
        acceptButtonStyleClass: 'confirm-dialog__accept',
        accept: () => {
          console.log("fdsfdsg");
          
          this.alertService.showSuccessMessage();
        },
      
        reject: () => {
          this.alertService.showWarningMessage();
          console.log("66666666");
          
        }
    });
   
  }

}


