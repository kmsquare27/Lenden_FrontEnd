import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Route, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { FeatureCodeEnum } from 'src/app/shared/Entity/feature-code.enum';
import { AccountService } from 'src/app/auth/account.service';

@Component({
    selector: 'app-debit-card-operations-settings-bank-config-form',
    templateUrl: './debit-card-operations-settings-bank-config-form.component.html',
    styleUrls: [
        './debit-card-operations-settings-bank-config-form.component.scss',
    ],
    standalone: false
})
export class DebitCardOperationsSettingsBankConfigFormComponent
  implements OnInit
{
  bankConfigCreationForm: FormGroup | any;

  bankConfigDeatils: any;
  isSaving = false;
  isEditMode = false;
  cardNetworkList: any[] = [];
  bankList: any[] = [];
  displayData: any;
  remarksDetails: any;
  accountData: any;
  // chargeDeductionPeriodList: any[] = [];

  constructor(
    private route: Router,
    private fb: FormBuilder,
    private alertService: AlertService,
    private debitCardOperationService: DebitCardOpeartionsService,
    private accountService: AccountService,
  ) {}

  ngOnInit() {
    this.getDropDowns();
    this.getAccount();
  }

  private getDropDowns() {
    forkJoin({
      cardNetworkListResponse: this.debitCardOperationService
        .getCardNetworkList()
        .pipe(catchError((error) => of(error))),
      bankListResponse: this.debitCardOperationService
        .getBankList()
        .pipe(catchError((error) => of(error))),
      // chargeDeductionPeriodListResponse: this.debitCardOperationService
      //   .getChargeDeductionPeriodList()
      //   .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.cardNetworkList = [...res.cardNetworkListResponse?.data];
      this.bankList = [...res.bankListResponse?.data];
      // this.chargeDeductionPeriodList = [
      //   ...res.chargeDeductionPeriodListResponse?.data,
      // ];
    });
  }

  modifyChargeDeductionList(data: any) {
    const result = Object.entries(data).map(([key, value]) => ({ key, value }));
  }

  initForm() {
    this.bankConfigCreationForm = this.fb.group({
      id: [],
      cardNetworkType: [null, Validators.required],
      clientBankName: [null, Validators.required],
      atmWithdrawalCharge: [null, Validators.required],
      cardCharge: [null, Validators.required],
      deliveryCharge: [null, Validators.required],
      // subscriptionCharge: [null, Validators.required],
      // chargeDeductionPeriod: [null, Validators.required],
      cardChargePercentageForCustomer: [null, Validators.required],
      atmWithdrawChargeFromCustmer: [null, Validators.required],
      rateCard: [null],
      email: this.accountData?.email,
      userIdentity: this.accountData?.phoneNo,
    });
  }

  getAccount() {
    this.accountService.fetch().subscribe({
      next: (res: any) => {
        this.accountData = res?.data;
        this.initForm();
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  submit() {
    delete this.bankConfigCreationForm?.value.id;
    this.displayData = JSON.stringify(this.bankConfigCreationForm?.value);
    this.remarksDetails = 'New data has been created';

    this.debitCardOperationService
      .createBankConfigMaker(
        this.bankConfigCreationForm?.value,
        this.displayData,
        this.remarksDetails,
        FeatureCodeEnum.ADD_BANK_CONFIGURATION
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.bankConfigCreationForm.reset();
          this.route.navigate([
            '/admin/debit-card-operations/settings',
            'active-bank-list',
          ]);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }
}
