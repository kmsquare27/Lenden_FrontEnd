import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { CommonService } from 'src/app/shared/services/common.service';
import { GenderEnum } from 'src/app/shared/Entity/gender.enum';
import { BankManagementService } from '../../bank-management/bank-management.service';
import { ILinkedBankFilter } from '../../bank-management/bank-management.models';
import { ICustomer } from '../../customer/customer.model';
import { CustomerService } from '../../customer/customer.service';
import { CustomerCareManagmentService } from '../customer-care-managment.service';

@Component({
    selector: 'app-customer-reset-pin',
    templateUrl: './customer-reset-pin.component.html',
    styleUrls: ['./customer-reset-pin.component.scss'],
    standalone: false
})
export class CustomerResetPinComponent implements OnInit {
  eKYCForm: FormGroup | any;
  customerInfo: ICustomer | any = null;
  accountStatus = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Password Need To Reset' },
    { value: 3, name: 'Account Restricted' },
    { value: 4, name: 'Account Temporary Blocked' },
    { value: 5, name: 'Account Closed' },
    { value: 6, name: 'Password Expired' },
    { value: 7, name: 'Basic Customer' },
    { value: 8, name: 'Unauthorized Customer' },
    { value: 9, name: 'Customer PIN Not Set' },
    { value: 10, name: 'Unauthorized Customer Force Password Change' },
    { value: 11, name: 'Device Binding Needed' },
    { value: 12, name: 'Customer PIN Reset' },
  ];

  eKYCStatus = [
    { value: 1, name: 'Basic' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];
  groupList: any = [];
  currentImgPath: string = '';
  currentImgLabel: string = '';
  occupations = [];
  salarySources = [];
  genders: any //= GenderEnum;
  approximateSalaries = [];
  userLinkedBankList: any[] = [];
  searchingForm: FormGroup = this.fb.group({
    walletNo: [null],
  });
  constructor(
    private fb: FormBuilder,
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected commonService: CommonService,
    protected customerService: CustomerService,
    protected chargeService: ChargeService,
    private bankService: BankManagementService,
    private customerCareService: CustomerCareManagmentService,
  ) {

  }

  ngOnInit(): void {
    this.eKYCForm = this.fb.group({
      customerStatus: ['', Validators.required],
      ekycStatus: ['', Validators.required],
    });
    this.getPersonalInfo();
    // this.getCustomerInfo();
    this.getGroupList();
  }


  getPersonalInfo() {
    this.commonService.personalInfo()
      .subscribe({
        next: (res: any) => {
          console.log(res);
          const personalInfo = res.body.data;
          this.occupations = personalInfo.occupations;
          this.salarySources = personalInfo.salarySources;
          this.genders = personalInfo.gender;

          this.approximateSalaries = personalInfo.approximateSalary;
          if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
        },
        error: (err: any) => {
          console.log(err);
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      });
  }

  getOccupation(val: any) {
    const arr = this.occupations as any[];
    return arr.find((el: any) => el.value === val)?.key ?? '';
  }
  getApproximateSalary(value: any) {
    const arr = this.approximateSalaries as any[];
    return arr.find((el: any) => el.value === value)?.key ?? '';
  }
  getSalarySource(value: any) {
    const arr = this.salarySources as any[];
    return arr.find((el: any) => el.value === value)?.key ?? '';
  }
  getGender(value: any) {
    const arr = this.genders as any[];
    console.log(arr);

    return arr.find((el: any) => el.value === value)?.key ?? '';
  }

  getAccountStatus(value: any) {
    return this.accountStatus.find(el => el.value === value)?.name ?? '';
  }

  getEkycStatus(value: any) {
    return this.eKYCStatus.find(el => el.value === value)?.name ?? '';
  }
  getGroup(code: any) {
    return this.groupList.find((el: any) => el.groupCode === code)?.groupName ?? '';
  }

  getGroupList() {
    this.chargeService.getGroupListDrowpDown()
      .subscribe({
        next: (res: any) => {
          this.groupList = res.data;
        },
        error: (err: any) => console.error(err),
      })
  }

  updateImgPath(value: any, label: string) {
    this.currentImgLabel = label;
    this.currentImgPath = value;
  }

  getCustomerInfo() {
    const id = this.activatedRoute.snapshot.params['id'];
    this.customerService.find(id)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
          }
          this.customerInfo = res.data;
          this.getLinkedBankList();
        },
        error: err => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      })

  }

  getLinkedBankList() {
    const queryModel: ILinkedBankFilter = new ILinkedBankFilter(0, -1);
    queryModel.userIdentity = this.customerInfo.userIdentity;
    queryModel.userType = 1;
    this.bankService.getLinkedBankList(queryModel).subscribe({
      next: (res: any) => {
        console.log(res.data);
        this.userLinkedBankList = [...res.data.data]
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
      }
    })
  }

  updateStatus() {
    if (this.eKYCForm.valid) {
      this.customerService.updateStatus(this.eKYCForm.value, this.customerInfo.userId)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          },
          error: () => {
            this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Something went wrong' });
          }
        })
    }
  }


  onSearch():void{
    let walletNo = this.searchingForm.value.walletNo;
    this.customerCareService.getPersonalInfo(walletNo)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode == ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.responseMessage, res.responseCode);
          }
          this.customerInfo = res.data;
          // this.getLinkedBankList();
        },
        error: err => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        },
      })
  }
}
