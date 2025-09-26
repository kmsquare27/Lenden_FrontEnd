import { QueryModel } from '../../../shared/common/query.model';
import { Component } from '@angular/core';
import { FormBuilder, FormControlName, FormGroup, Validators, FormControl } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableLazyLoadEvent } from 'primeng/table';
import { OverlayPanel } from 'primeng/overlaypanel';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { CounterService } from '../counter-management.service';
import saveAs from 'file-saver';
import { ActivatedRoute } from '@angular/router';
import { ICounterFilter } from '../counter-management.model'


@Component({
    selector: 'app-counter-management',
    templateUrl: './counter-management.component.html',
    styleUrls: ['./counter-management.component.scss'],
    standalone: false
})
export class CounterManagementComponent {
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  queryModel: ICounterFilter = new ICounterFilter(0,10);
  totalSize: number = 0; 
  counterList:any;
  applyButtonDisabled: boolean = false;
  buttonDisabled: boolean = false;
  selectAllChecked = false;
  selectedItems: any[] = [];

  smsReceiverType = [
		{ name: 'MERCHANT', value: 1 },
		{ name: 'COUNTER', value: 2 },
		{ name: 'BOTH', value: 3 },
	  ];



  // changeStatusForm: FormGroup = this.fb.group({
  //   counterList : [''],
	// 	isActive: false,
	//   });


  status = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Inactive' },
    // { value: 3, name: 'Delete' }
  ];

  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private counterService: CounterService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
  ) { }

  ngOnInit(): void {
    this.buttonDisabled = true;
    this.fetchCounterList();
    

    // this.changeStatusForm = this.fb.group({
		// 	counterList: [this.counterList],
		// 	isActive:false,
		// }, {
		//   validator: this.customValidator
		// });
  }

    customValidator(formGroup: FormGroup) {
      const isActive = formGroup.get('isActive')?.value;
    }

    getStatus(value: any) {
      return this.status.find(el => el.value === value)?.name;
    }

    getSmsReceiverTypeName(value:any) {
      const type = this.smsReceiverType.find(item => item.value === value);
      return type ? type.name : '';
    } 

  fetchCounterList() {
    this.counterService.getCounterList(this.queryModel).subscribe({
      next: (res: any) => {
        this.queryModel.pageNumber = res.data.currentPage - 1;
        this.queryModel.pageSize = res.data.pageSize;
        this.totalSize = res.data.totalItems;

        this.counterList = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  onDateSelected() {
    if ((this.queryModel.fromDate && !this.queryModel.toDate) || (!this.queryModel.fromDate && this.queryModel.toDate)) {
      this.applyButtonDisabled = true;
    } 
    else {
      this.applyButtonDisabled = false;
    }
  }

  onCheckboxChange(item: any): void {
    item.isChecked = !item.isChecked;
    if(item.length) {
      this.counterList.map((counter: any) => counter.isChecked = item.isChecked)
    }
    this.buttonDisabled = this.counterList.every((counter: any) => !counter.isChecked);

  }

  protected loadData(event: TableLazyLoadEvent) {
    this.queryModel = { ...this.commonService.getPaginationQuery(event, this.queryModel) }
    this.fetchCounterList();
  }

  submit(isActive: any){
    this.selectedItems = this.counterList.filter((counter:any) => counter.isChecked);
    const selectedUserNames = this.selectedItems.map(item => item.userName);

    const payload = {
      counterList: selectedUserNames,
      status: isActive
    };

    let actionType: string;

    if (isActive === 1) {
      actionType = 'Activate';
    } else if (isActive === 2) {
      actionType = 'Deactivate';
    } else {
      actionType = 'Delete';
    }

    this.confirmationService.confirm({
      message: `Are you sure to ${actionType.toLowerCase()} this counter?`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      rejectButtonStyleClass: isActive === 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      acceptButtonStyleClass: isActive !== 1 ? 'confirm-dialog__accept' : 'confirm-dialog__reject',
      accept: () => {
        this.counterService.updateStatus(payload)
          .subscribe({
            next: (res: any) => {
              this.messageService.add({
                severity: 'success',
                summary: 'Success',
                detail: res.responseMessage
              });
              this.fetchCounterList();
            },
            error: (err: any) => {
              this.messageService.add({
                severity: 'error',
                summary: 'Error',
                detail: err.error.responseMessage
              });
              this.fetchCounterList();
            }
          });

        this.buttonDisabled = true;
      },
      reject: () => {
        this.alertService.showWarningMessage();
      }
    });

    } 

  protected onFilter(op: OverlayPanel, event: Event) {
    if (this.queryModel?.fromDate && this.queryModel?.toDate) {
      this.queryModel.fromDate = new Date(this.queryModel.fromDate);
      this.queryModel.toDate = new Date(this.queryModel.toDate);

      this.queryModel.fromDate = this.queryModel.fromDate ? this.queryModel.fromDate.toISOString().split('T')[0] : '';
      this.queryModel.toDate = this.queryModel.toDate ? this.queryModel.toDate.toISOString().split('T')[0] : '';
    }

    if (
      (this.queryModel.fromDate && this.queryModel.toDate) || this.queryModel.merchantIdentity || this.queryModel.status
    ) {
      this.queryModel.pageNumber = 0;
      this.queryModel.pageSize = 10;
      this.fetchCounterList();
      op.hide();
    }
  }

  protected onReset(op: OverlayPanel, event: Event) {
    this.maxFromDate = new Date();
    this.maxToDate = new Date();
    this.queryModel = new ICounterFilter(0, 10);
    this.fetchCounterList();
    op.hide();
  }
}
