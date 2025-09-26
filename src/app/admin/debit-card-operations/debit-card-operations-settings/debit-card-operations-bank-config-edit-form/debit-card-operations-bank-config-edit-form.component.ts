import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DebitCardOpeartionsService } from '../../debit-card-opeartions.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { Validators } from 'ngx-editor';
import { FeatureCodeDebitCardOperationsEnum } from 'src/app/shared/Entity/feature-code-debit-card-operations';

@Component({
    selector: 'app-debit-card-operations-bank-config-edit-form',
    templateUrl: './debit-card-operations-bank-config-edit-form.component.html',
    styleUrls: ['./debit-card-operations-bank-config-edit-form.component.css'],
    standalone: false
})
export class DebitCardOperationsBankConfigEditFormComponent implements OnInit {
  bankConfigUpdateForm: FormGroup | any;
  bankConfigDetails: any;
  otherBankAtmWithdrawalChargePercentage: any;
  cardChargePercentageForCustomer: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private fb: FormBuilder,
    private alertService: AlertService,
    private debitCardOperationService: DebitCardOpeartionsService,
    protected activatedRoute: ActivatedRoute,
    private route: Router
  ) {}

  ngOnInit() {
    this.getDetailedBankConfigInfo();
  }

  getDetailedBankConfigInfo() {
    const id = this.activatedRoute.snapshot.params['id'];

    this.debitCardOperationService.getBankConfigDetails(id).subscribe({
      next: (res: any) => {
        if (res.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
        this.bankConfigDetails = res?.data;
        this.otherBankAtmWithdrawalChargePercentage =
          res?.data?.otherBankAtmWithdrawalChargePercentage;
        this.cardChargePercentageForCustomer =
          res?.data?.cardChargePercentageForCustomer;
        this.initForm();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  initForm() {
    this.bankConfigUpdateForm = this.fb.group({
      atmWithdrawalCharge: [
        this.bankConfigDetails?.atmWithdrawalCharge,
        Validators.required,
      ],
      cardCharge: [this.bankConfigDetails.cardCharge, Validators.required],
      deliveryCharge: [
        this.bankConfigDetails?.deliveryCharge,
        Validators.required,
      ],
      otherBankAtmWithdrawalChargePercentage: [
        this.bankConfigDetails?.otherBankAtmWithdrawalChargePercentage?.toString(),
        Validators.required,
      ],
      cardChargePercentageForCustomer: [
        this.bankConfigDetails?.cardChargePercentageForCustomer?.toString(),
        Validators.required,
      ],
    });
  }

  submit() {
    this.displayData = JSON.stringify(this.bankConfigUpdateForm?.value);
    this.remarksDetails = 'Data has been updated';
    this.debitCardOperationService
      .updateBankConfigInfoToMaker(
        this.activatedRoute.snapshot.params['id'],
        this.bankConfigUpdateForm.value,
        this.displayData,
        this.remarksDetails,
        FeatureCodeDebitCardOperationsEnum.UPDATE_BANK_CONFIGURATION
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.bankConfigUpdateForm.reset();
          this.route.navigate([
            '/admin/debit-card-operations/settings',
            'active-bank-list',
          ]);
        },
        error: (err: any) => {
          console.log('The Error', err);

          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }
}
