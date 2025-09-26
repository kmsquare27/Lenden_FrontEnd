import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import saveAs from 'file-saver';
import { MessageService } from 'primeng/api';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { BankManagementService } from '../../bank-management/bank-management.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { CustomerService } from '../customer.service';
import {
  formatNumberWithFourDecimals,
  IMAGE_BASE_URL,
} from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-customer-details',
    templateUrl: './customer-details.component.html',
    styleUrls: ['./customer-details.component.scss'],
    standalone: false
})
export class CustomerDetailsComponent {
  eKYCForm: FormGroup | any;
  customerInfo: any | null;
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
  public formatNumberWithFourDecimals = formatNumberWithFourDecimals;
  isShowDeviceDetails: boolean = false;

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
  genders: any; //= GenderEnum;
  approximateSalaries = [];
  userLinkedBankList: any[] = [];
  searchingForm: FormGroup = this.fb.group({
    walletNo: [null],
  });

  showPinResetModal: boolean = false;
  isResettingPin: boolean = false;
  constructor(
    private fb: FormBuilder,
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    protected commonService: CommonService,
    protected customerService: CustomerService,
    protected chargeService: ChargeService,
    private bankService: BankManagementService
  ) {}

  ngOnInit(): void {
    this.eKYCForm = this.fb.group({
      customerStatus: ['', Validators.required],
      ekycStatus: ['', Validators.required],
    });
    this.getPersonalInfo();
    this.getCustomerInfo();
    this.getGroupList();
  }

  getPersonalInfo() {
    this.commonService.personalInfo().subscribe({
      next: (res: any) => {
        const personalInfo = res.body.data;
        this.occupations = personalInfo.occupations;
        this.salarySources = personalInfo.salarySources;
        this.genders = personalInfo.gender;

        this.approximateSalaries = personalInfo.approximateSalary;
        if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
  openPinResetModal(): void {
    this.showPinResetModal = true;
  }

  closePinResetModal(): void {
    this.showPinResetModal = false;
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
    if (!value) return '';
    return this.genders.find((el: any) => el.value === value)?.key ?? value;
  }

  getAccountStatus(value: any) {
    return this.accountStatus.find((el) => el.value === value)?.name ?? '';
  }

  getEkycStatus(value: any) {
    return this.eKYCStatus.find((el) => el.value === value)?.name ?? '';
  }
  getGroup(code: any) {
    return (
      this.groupList.find((el: any) => el.groupCode === code)?.groupName ?? ''
    );
  }

  getGroupList() {
    this.chargeService.getGroupListDrowpDown().subscribe({
      next: (res: any) => {
        this.groupList = res.data;
      },
      error: (err: any) => console.error(err),
    });
  }

  updateImgPath(value: any, label: string) {
    this.currentImgLabel = label;
    this.currentImgPath = value;
  }

  getCustomerInfo() {
    const id = this.activatedRoute.snapshot.params['id'];
    this.customerService.find(id).subscribe({
      next: (res: any) => {
        if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
        this.customerInfo = res.data;
        if (this.customerInfo?.deviceDetails != null) {
          this.isShowDeviceDetails = true;
        }
        // this.getLinkedBankList();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  // getLinkedBankList() {
  //   const queryModel: ILinkedBankFilter = new ILinkedBankFilter(0, -1);
  //   queryModel.userIdentity = this.customerInfo.userIdentity;
  //   queryModel.userType = 1;
  //   this.bankService.getLinkedBankList(queryModel).subscribe({
  //     next: (res: any) => {
  //       console.log(res.data);
  //       this.userLinkedBankList = [...res.data.data]
  //     },
  //     error: (err: any) => {
  //       this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
  //     }
  //   })
  // }

  updateStatus() {
    if (this.eKYCForm.valid) {
      this.customerService
        .updateStatus(this.eKYCForm.value, this.customerInfo.userId)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          },
          error: () => {
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: 'Something went wrong',
            });
          },
        });
    }
  }

  confirmPinReset(): void {
    this.isResettingPin = true;
    const sessionId = 'undefined';

    // First get the customer info for PIN reset
    this.customerService
      .customerInfoForPinReset(this.customerInfo.userIdentity, sessionId)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const customerData = res.body.data;
            const payload = {
              userIdentity: this.customerInfo.userIdentity,
              accountCreationDate: customerData.accountCreationDate,
            };
            this.customerService.generateTempPassword(payload).subscribe({
              next: (genRes: any) => {
                this.alertService.showCommonAlertMessage(
                  genRes.body?.responseMessage || genRes.responseMessage,
                  genRes.body?.responseCode || genRes.responseCode
                );
                this.isResettingPin = false;
                this.closePinResetModal();
              },
              error: (genErr: any) => {
                this.alertService.showCommonAlertMessage(
                  genErr.error?.responseMessage || genErr.message,
                  genErr.error?.responseCode || genErr.status
                );
                this.isResettingPin = false;
              },
            });
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.isResettingPin = false;
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error?.responseMessage || err.message,
            err.error?.responseCode || err.status
          );
          this.isResettingPin = false;
        },
      });
  }

  exportFormPdf(userIdentity: string) {
    this.customerService.generateFormPDF(userIdentity).subscribe({
      next: (res: any) => {
        this.downloadFile(res);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  downloadFile(res: any) {
    const fileName = 'ekyc_profile_' + this.customerInfo?.userIdentity;
    const blob = new Blob([res], { type: 'application/pdf' });
    const file = new File([blob], fileName + '.pdf', {
      type: 'application/pdf',
    });
    saveAs(file);
  }

  change12hourFormat(date: string) {
    if (!date || date.split(' ').length != 2) return null;

    const [datePart, timePart] = date.split(' ');
    const [hours, minutes] = timePart
      .split(':')
      .map((part) => parseInt(part, 10));
    const meridiem = hours >= 12 ? 'PM' : 'AM';

    let hours12 = hours % 12;
    hours12 = hours12 === 0 ? 12 : hours12;

    const formattedTime = `${hours12}:${minutes
      .toString()
      .padStart(2, '0')} ${meridiem}`;

    const finalDate = `${datePart} ${formattedTime}`;
    return finalDate;
  }
  getImageUrl(path: string): string {
    if (!path) return '';
    return IMAGE_BASE_URL + path;
  }
}
