import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EMAIL_PATTERN,
  MOBILE_NUM_REGEX,
} from 'src/app/shared/common/common.constant';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IMerchantBankAccount } from '../merchant-request.model';
import { MerchantService } from '../../merchant.service';

@Component({
    selector: 'app-merchant-bank-account-form',
    templateUrl: './merchant-bank-account-form.component.html',
    styleUrls: ['./merchant-bank-account-form.component.scss'],
    standalone: false
})
export class MerchantBankAccountFormComponent {
  merchantForm: FormGroup | null = null;
  merchantDetails: IMerchantBankAccount | null = null;
  userIdentity: any;
  merChantDropDown: any[] = [];
  merchantList: any[] = [];
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  isEditMode = false;

  constructor(
    private activatedRoute: ActivatedRoute,
    private merchantService: MerchantService,
    private route: Router,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.userIdentity = this.activatedRoute.snapshot.params['userIdentity'];

    this.getRegisteredMerchantList();
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.isEditMode = true;
      this.initiateForm();
      this.getMerchantBankDetails(id);
    } else {
      this.initiateForm();
    }
  }

  protected getRegisteredMerchantList() {
    const merchantQueryModel = new IMerchantBankAccount(0, -1);
    this.merchantService.merchantRegQuery(merchantQueryModel).subscribe({
      next: (res: any) => {
        this.merchantList = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getMerchantBankDetails(id: any) {
    this.merchantService.getMerchantBankAccountDetails(id).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.merchantDetails = res.body.data;
          this.initiateForm();
          this.setValidation();
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
        this.route.navigate(['/admin', 'merchant-user-management']);
      },
    });
  }

  initiateForm() {
    this.merchantForm = new FormGroup({
      id: new FormControl(this.merchantDetails?.id),
      userIdentity: new FormControl(this.userIdentity),
      bankAccountName: new FormControl(this.merchantDetails?.bankAccountName, [
        Validators.required,
      ]),
      bankName: new FormControl(this.merchantDetails?.bankName, [
        Validators.required,
      ]),
      bankBranchName: new FormControl(this.merchantDetails?.bankBranchName, [
        Validators.required,
      ]),
      bankAccountNo: new FormControl(this.merchantDetails?.bankAccountNo, [
        Validators.required,
      ]),
      routingNumber: new FormControl(this.merchantDetails?.routingNumber, [
        Validators.required,
      ]),
      remarks: new FormControl(this.merchantDetails?.remarks, [
        Validators.required,
      ]),
      isActive: new FormControl(this.merchantDetails?.isActive || false),
    });
  }

  setValidation() {
    if (this.merchantDetails) {
      this.merchantForm?.get('password')?.setValidators(null);
    }
  }

  updateForm(bankDetails: any) {
    this.merchantForm?.patchValue({
      userIdentity: this.userIdentity,
      bankAccountName: this.merchantDetails?.bankAccountName,
      bankName: this.merchantDetails?.bankName,
      bankBranchName: this.merchantDetails?.bankBranchName,
      bankAccountNo: this.merchantDetails?.bankAccountNo,
      routingNumber: this.merchantDetails?.routingNumber,
      remarks: this.merchantDetails?.remarks,
      isActive: this.merchantDetails?.isActive,
    });
  }

  loadData() {
    this.previousData = {
      userIdentity: this.userIdentity,
      bankAccountName: this.merchantDetails?.bankAccountName,
      bankName: this.merchantDetails?.bankName,
      bankBranchName: this.merchantDetails?.bankBranchName,
      bankAccountNo: this.merchantDetails?.bankAccountNo,
      routingNumber: this.merchantDetails?.routingNumber,
      remarks: this.merchantDetails?.remarks,
      isActive: this.merchantDetails?.isActive,
    };

    this.updatedData = {
      userIdentity: this.userIdentity,
      bankAccountName: this.merchantForm?.value.bankAccountName,
      bankName: this.merchantForm?.value.bankName,
      bankBranchName: this.merchantForm?.value.bankBranchName,
      bankAccountNo: this.merchantForm?.value.bankAccountNo,
      routingNumber: this.merchantForm?.value.routingNumber,
      remarks: this.merchantForm?.value.remarks,
      isActive: this.merchantForm?.value.isActive,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  create() {
    this.merchantForm?.patchValue(this.userIdentity);
    this.loadData();
    this.remarksDetails = 'New merchant bank account has been created';
    this.merchantService
      .createMerchantBankAC(
        this.merchantForm?.value,
        this.displayData,
        this.remarksDetails
      )
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.initiateForm();
            // this.route.navigate(['/admin', 'merchant/requests']);
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            // this.route.navigate(['/admin', 'merchant/requests'])
          }
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  edit() {
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );
    const payload = new IMerchantBankAccount(0, -1);
    payload.userIdentity = this.merchantForm?.patchValue(this.userIdentity);
    payload.id = this.merchantForm?.get('id')?.value;
    payload.bankAccountName =
      this.merchantForm?.get('bankAccountName')?.value ||
      this.merchantDetails?.bankAccountName;
    payload.bankName =
      this.merchantForm?.get('bankName')?.value ||
      this.merchantDetails?.bankName;
    payload.bankBranchName =
      this.merchantForm?.get('bankBranchName')?.value ||
      this.merchantDetails?.bankBranchName;
    payload.bankAccountNo =
      this.merchantForm?.get('bankAccountNo')?.value ||
      this.merchantDetails?.bankAccountNo;
    payload.routingNumber =
      this.merchantForm?.get('routingNumber')?.value ||
      this.merchantDetails?.routingNumber;
    payload.remarks =
      this.merchantForm?.get('remarks')?.value || this.merchantDetails?.remarks;
    payload.isActive =
      this.merchantForm?.get('isActive')?.value ||
      this.merchantDetails?.isActive;

    if (this.remarksDetails.startsWith('F')) {
      this.merchantService
        .editMerchantBankAC(payload, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              // this.route.navigate(['/admin', 'merchant/requests'])
            } else {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              // this.route.navigate(['/admin', 'merchant/requests'])
            }
          },
          error: (err: any) => {
            this.alertService.showErrorMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }
}
