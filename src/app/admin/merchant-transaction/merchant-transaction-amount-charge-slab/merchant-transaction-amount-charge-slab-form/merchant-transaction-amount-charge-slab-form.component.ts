import { TempRequestService } from './../../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantTransactionAmountChargeSlabService } from '../merchant-transaction-amount-charge-slab.service';
import { MerchantTransactionFeatureService } from '../../merchant-transaction-feature/merchant-transaction-feature.service';
import { forkJoin, catchError, of } from 'rxjs';

@Component({
    selector: 'app-merchant-transaction-amount-charge-slab-form',
    templateUrl: './merchant-transaction-amount-charge-slab-form.component.html',
    styleUrls: ['./merchant-transaction-amount-charge-slab-form.component.scss'],
    standalone: false
})
export class MerchantTransactionAmountChargeSlabFormComponent {
  amountChargeSlabForm: FormGroup | any;

  amountChargeSlabDetails: any;
  isSaving = false;
  isEditMode = false;
  transactionFeatures: any[] = [];
  chargeSelectors: any[] = [];
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private transactionFeaturesService: MerchantTransactionFeatureService,
    private transactionAmountChargeSlabService: MerchantTransactionAmountChargeSlabService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.getDropDowns();
    const id = this.activatedRoute.snapshot.params['id'] || null;
    if (id !== null) {
      this.getDetails(id);
      this.isEditMode = true;
    }
    this.initForm();
  }

  private getDropDowns() {
    forkJoin({
      features: this.transactionFeaturesService
        .getFeatureCodeDropDown()
        .pipe(catchError((error) => of(error))),
      chargeSelectors: this.transactionAmountChargeSlabService
        .getChargeSelectorList()
        .pipe(catchError((error) => of(error))),
    }).subscribe((res: any) => {
      this.transactionFeatures = [...res.features.data];
      this.chargeSelectors = [...res.chargeSelectors.data];
    });
  }

  initForm() {
    this.amountChargeSlabForm = this.fb.group({
      id: [],
      minAmount: [null, Validators.required],
      maxAmount: [null, Validators.required],
      fixedChargeValue: [null, Validators.required],
      percentageCharge: [null, Validators.required],
      chargeSelector: [null, Validators.required],
      transactionFeatureCode: [null, Validators.required],
    });
  }

  getDetails(id: string | any): void {
    this.transactionAmountChargeSlabService.find(id).subscribe({
      next: (res: any) => {
        this.initForm();
        this.amountChargeSlabDetails = res.body.data;
        this.updateForm(this.amountChargeSlabDetails);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  updateForm(data: any) {
    this.amountChargeSlabForm.patchValue(data);
  }

  getTransactionFeatureName(transactionFeatureCode: any) {
    return this.transactionFeatures.find(
      (el) => el.transactionFeatureCode === transactionFeatureCode
    )?.transactionFeatureName;
  }

  getChargeSelectorName(selectorCode: any) {
    return this.chargeSelectors.find((el) => el.selectorCode === selectorCode)
      ?.selectorType;
  }

  loadData() {
    this.previousData = {
      minAmount: this.amountChargeSlabDetails?.minAmount,
      maxAmount: this.amountChargeSlabDetails?.maxAmount,
      fixedChargeValue: this.amountChargeSlabDetails?.fixedChargeValue,
      percentageCharge: this.amountChargeSlabDetails?.percentageCharge,
      chargeSelectorName: this.getChargeSelectorName(
        this.amountChargeSlabDetails?.chargeSelector
      ),
      transactionFeatureName: this.getTransactionFeatureName(
        this.amountChargeSlabDetails?.transactionFeatureCode
      ),
    };

    this.updatedData = {
      minAmount: this.amountChargeSlabForm?.value?.minAmount,
      maxAmount: this.amountChargeSlabForm?.value?.maxAmount,
      fixedChargeValue: this.amountChargeSlabForm?.value?.fixedChargeValue,
      percentageCharge: this.amountChargeSlabForm?.value?.percentageCharge,
      chargeSelectorName: this.getChargeSelectorName(
        this.amountChargeSlabForm?.value?.chargeSelector
      ),
      transactionFeatureName: this.getTransactionFeatureName(
        this.amountChargeSlabForm?.value?.transactionFeatureCode
      ),
    };
  }

  submit() {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      if (this.remarksDetails.startsWith('F')) {
        this.transactionAmountChargeSlabService
          .update(
            this.amountChargeSlabForm?.value,
            this.displayData,
            this.remarksDetails
          )
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.router.navigate([
                '/admin',
                'merchant-transaction-amount-charge-slab',
              ]);
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      } else {
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
      }
    } else {
      this.remarksDetails = 'New data has been created';
      delete this.amountChargeSlabForm?.value.id;
      this.transactionAmountChargeSlabService
        .create(
          this.amountChargeSlabForm?.value,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate([
              '/admin',
              'merchant-transaction-amount-charge-slab',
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
}
