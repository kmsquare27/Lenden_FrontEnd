import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import {
  IBillingIntegration,
  NewBillingIntegration,
} from '../billing-integration.model';
import { BillingIntegrationService } from '../billing-integration.service';
import { CommonService } from 'src/app/shared/services/common.service';
// import { AbstractControl, ValidatorFn, ValidationErrors } from '@angular/forms';

// export function jsonValidator(): ValidatorFn {
//   return (control: AbstractControl): ValidationErrors | null => {
//     try {
//       JSON.parse(control.value);
//       return null;
//     } catch (error) {
//       return { invalidJson: true };
//     }
//   };
// }

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<
  Omit<T, 'id'>
> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IBillingIntegration for edit and NewBillingIntegrationFormGroupInput for create.
 */
type BillingIntegrationFormGroupInput =
  | IBillingIntegration
  | PartialWithRequiredKeyOf<NewBillingIntegration>;

type BillingIntegrationFormDefaults = Pick<NewBillingIntegration, 'id'>;

type BillingIntegrationFormGroupContent = {
  id: FormControl<IBillingIntegration['id'] | NewBillingIntegration['id']>;
  featureCode: FormControl<IBillingIntegration['featureCode']>;
  aggregatorCode: FormControl<IBillingIntegration['aggregatorCode']>;
  infoRequestBody: FormControl<IBillingIntegration['infoRequestBody']>;
  infoResponseBody: FormControl<IBillingIntegration['infoResponseBody']>;
  billPaymentRequestBody: FormControl<
    IBillingIntegration['billPaymentRequestBody']
  >;
  billPaymentResponseBody: FormControl<
    IBillingIntegration['billPaymentResponseBody']
  >;
  statusRequestBody: FormControl<IBillingIntegration['statusRequestBody']>;
  statusResponseBody: FormControl<IBillingIntegration['statusResponseBody']>;
  tokenRequestBody: FormControl<IBillingIntegration['tokenRequestBody']>;
  tokenResponseBody: FormControl<IBillingIntegration['tokenResponseBody']>;
  priority: FormControl<IBillingIntegration['priority']>;
  status: FormControl<IBillingIntegration['status']>;
  tokenUrl: FormControl<IBillingIntegration['tokenUrl']>;
  checkInfoUrl: FormControl<IBillingIntegration['checkInfoUrl']>;
  billPaymentUrl: FormControl<IBillingIntegration['billPaymentUrl']>;
  billStatusUrl: FormControl<IBillingIntegration['billStatusUrl']>;
  // merchantWalletNumber: FormControl<IBillingIntegration['merchantWalletNumber']>;
  commissionAmount: FormControl<IBillingIntegration['commissionAmount']>;
};

export type BillingIntegrationFormGroup =
  FormGroup<BillingIntegrationFormGroupContent>;

@Component({
    selector: 'app-billing-integration-form',
    templateUrl: './billing-integration-form.component.html',
    styleUrls: ['./billing-integration-form.component.scss'],
    standalone: false
})
export class BillingIntegrationFormComponent {
  billingIntegrationForm: FormGroup | null = null;
  isSaving = false;
  billingIntegration: IBillingIntegration | null = null;

  editForm: BillingIntegrationFormGroup =
    this.createBillingIntegrationFormGroup();
  selectedCategory: any;
  aggregatorCode: any;
  featureCode: any;
  biller: any;
  features: any;

  priority = [
    { name: 'Low', value: 1 },
    { name: 'Medium', value: 2 },
    { name: 'High', value: 3 },
  ];

  status: any = [
    { name: 'Active', value: 1 },
    { name: 'Inactive', value: 2 },
  ];

  aggregators: any = [
    { aggregatorName: 'Ek Pay', aggregatorCode: '101' },
    { aggregatorName: 'SSL WIRELESS', aggregatorCode: '102' },
  ];
  isEditMode: boolean = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected alertService: AlertService,
    private commonService: CommonService,
    protected billingIntegrationService: BillingIntegrationService,
    protected tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.getAggregatorList();
    this.getFeatureList();
    this.featureCode = this.activatedRoute.snapshot.params['featureCode'];
    this.aggregatorCode = this.activatedRoute.snapshot.params['aggregatorCode'];
    if (this.featureCode != null && this.aggregatorCode != null) {
      this.getDetails(this.aggregatorCode, this.featureCode);
      this.isEditMode = true;
    }
  }

  getAggregatorList() {
    this.commonService.aggregatorList().subscribe({
      next: (res: any) => {
        this.aggregators = res.body.data;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getFeatureList() {
    this.billingIntegrationService.featureList().subscribe({
      next: (res: any) => {
        this.features = res.body.data;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getDetails(aggregatorCode: any, featureCode: any): void {
    this.billingIntegrationService.find(aggregatorCode, featureCode).subscribe({
      next: (res: any) => {
        this.biller = res.body.data;
        this.updateForm(this.biller as any);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getAggregatorName(aggregatorCode: any) {
    return this.aggregators.find(
      (el: any) => el.aggregatorCode === aggregatorCode
    )?.aggregatorName;
  }

  getPriorityLabel(value: any) {
    return this.priority.find((el: any) => el.value === value)?.name;
  }

  getStatusLabel(value: any) {
    return this.status.find((el: any) => el.value === value)?.name;
  }

  loadData() {
    this.previousData = {
      featureCode: this.biller?.featureCode,
      aggregatorName: this.getAggregatorName(this.biller?.aggregatorCode),
      infoRequestBody: this.biller?.infoRequestBody || null,
      infoResponseBody: this.biller?.infoResponseBody || null,
      billPaymentRequestBody: this.biller?.billPaymentRequestBody || null,
      billPaymentResponseBody: this.biller?.billPaymentResponseBody || null,
      statusRequestBody: this.biller?.statusRequestBody || null,
      statusResponseBody: this.biller?.statusResponseBody || null,
      tokenRequestBody: this.biller?.tokenRequestBody || null,
      tokenResponseBody: this.biller?.tokenResponseBody || null,
      priority: this.getPriorityLabel(this.biller?.priority),
      status: this.getStatusLabel(this.biller?.status),
      tokenUrl: this.biller?.tokenUrl || null,
      checkInfoUrl: this.biller?.checkInfoUrl || null,
      billPaymentUrl: this.biller?.billPaymentUrl || null,
      billStatusUrl: this.biller?.billStatusUrl || null,
      commissionAmount: this.biller?.commissionAmount,
    };

    this.updatedData = {
      featureCode: this.editForm?.value.featureCode,
      aggregatorName: this.getAggregatorName(
        this.editForm?.value.aggregatorCode
      ),
      infoRequestBody: this.editForm?.value.infoRequestBody || null,
      infoResponseBody: this.editForm?.value.infoResponseBody || null,
      billPaymentRequestBody:
        this.editForm?.value.billPaymentRequestBody || null,
      billPaymentResponseBody:
        this.editForm?.value.billPaymentResponseBody || null,
      statusRequestBody: this.editForm?.value.statusRequestBody || null,
      statusResponseBody: this.editForm?.value.statusResponseBody || null,
      tokenRequestBody: this.editForm?.value.tokenRequestBody || null,
      tokenResponseBody: this.editForm?.value.tokenResponseBody || null,
      priority: this.getPriorityLabel(this.editForm?.value.priority),
      status: this.getStatusLabel(this.editForm?.value.status),
      tokenUrl: this.editForm?.value.tokenUrl || null,
      checkInfoUrl: this.editForm?.value.checkInfoUrl || null,
      billPaymentUrl: this.editForm?.value.billPaymentUrl || null,
      billStatusUrl: this.editForm?.value.billStatusUrl || null,
      commissionAmount: this.editForm?.value.commissionAmount,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  submit(): void {
    // this.isSaving = true;
    this.loadData();
    const billingIntegration = this.getBillingIntegration(this.editForm);

    // if (!this.validateJsonFields()) {
    //   this.alertService.showErrorMessage('Invalid JSON format. Please fill JSON fields with correct format.');
    //   return;
    // }

    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );

      if (this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(
          this.billingIntegrationService.update(
            billingIntegration,
            this.displayData,
            this.remarksDetails
          )
        );
      } else {
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
      }
    } else {
      this.remarksDetails = 'New data has been created';
      this.subscribeToSaveResponse(
        this.billingIntegrationService.create(
          billingIntegration,
          this.displayData,
          this.remarksDetails
        )
      );
    }
  }

  // private validateJsonFields(): boolean {
  //   const isInfoRequestBodyValid = this.editForm.get('infoRequestBody')?.value
  //     ? this.isJsonValid(this.editForm.get('infoRequestBody')?.value)
  //     : false;

  //   const isBillPaymentRequestBodyValid = this.editForm.get('billPaymentRequestBody')?.value
  //     ? this.isJsonValid(this.editForm.get('billPaymentRequestBody')?.value)
  //     : false;

  //   return (
  //     isInfoRequestBodyValid &&
  //     isBillPaymentRequestBodyValid &&
  //     (this.editForm.get('infoResponseBody')?.value === '' || this.isJsonValid(this.editForm.get('infoResponseBody')?.value)) &&
  //     (this.editForm.get('billPaymentResponseBody')?.value === '' || this.isJsonValid(this.editForm.get('billPaymentResponseBody')?.value)) &&
  //     (this.editForm.get('statusRequestBody')?.value === '' || this.isJsonValid(this.editForm.get('statusRequestBody')?.value)) &&
  //     (this.editForm.get('statusResponseBody')?.value === '' || this.isJsonValid(this.editForm.get('statusResponseBody')?.value)) &&
  //     (this.editForm.get('tokenRequestBody')?.value === '' || this.isJsonValid(this.editForm.get('tokenRequestBody')?.value)) &&
  //     (this.editForm.get('tokenResponseBody')?.value === '' || this.isJsonValid(this.editForm.get('tokenResponseBody')?.value))
  //   );
  // }

  // private isJsonValid(value: string): boolean {
  //   try {
  //     JSON.parse(value);
  //     return true;
  //   } catch (error) {
  //     console.error('Error parsing JSON:', error);
  //     return false;
  //   }
  // }

  protected subscribeToSaveResponse(
    result: Observable<HttpResponse<any>>
  ): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: (res: any) =>
        this.onSaveSuccess(res.body.responseMessage, res.body.responseCode),
      error: (err) =>
        this.onSaveError(err.error.responseMessage, err.error.responseCode),
    });
  }

  protected onSaveSuccess(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
    this.previousState();
  }

  protected onSaveError(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }
  createBillingIntegrationFormGroup(
    billingIntegration: BillingIntegrationFormGroupInput = { id: null }
  ): BillingIntegrationFormGroup {
    const billingIntegrationRawValue = {
      ...this.getFormDefaults(),
      ...billingIntegration,
    };
    return new FormGroup<BillingIntegrationFormGroupContent>({
      id: new FormControl(
        { value: billingIntegrationRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),

      featureCode: new FormControl(billingIntegrationRawValue.featureCode, [
        Validators.required,
      ]),
      aggregatorCode: new FormControl(
        billingIntegrationRawValue.aggregatorCode,
        [Validators.required]
      ),
      infoRequestBody: new FormControl(
        billingIntegrationRawValue.infoRequestBody,
        [Validators.required]
      ),
      // infoRequestBody: new FormControl(billingIntegrationRawValue.infoRequestBody, [ Validators.required, jsonValidator()]),
      infoResponseBody: new FormControl(
        billingIntegrationRawValue.infoResponseBody
      ),
      billPaymentRequestBody: new FormControl(
        billingIntegrationRawValue.billPaymentRequestBody,
        [Validators.required]
      ),
      // billPaymentRequestBody: new FormControl(billingIntegrationRawValue.billPaymentRequestBody, [Validators.required,jsonValidator()]),
      billPaymentResponseBody: new FormControl(
        billingIntegrationRawValue.billPaymentResponseBody
      ),
      statusRequestBody: new FormControl(
        billingIntegrationRawValue.statusRequestBody
      ),
      statusResponseBody: new FormControl(
        billingIntegrationRawValue.statusResponseBody
      ),
      tokenRequestBody: new FormControl(
        billingIntegrationRawValue.tokenRequestBody
      ),
      tokenResponseBody: new FormControl(
        billingIntegrationRawValue.tokenResponseBody
      ),
      priority: new FormControl(billingIntegrationRawValue.priority, [
        Validators.required,
      ]),
      status: new FormControl(billingIntegrationRawValue.status, [
        Validators.required,
      ]),
      tokenUrl: new FormControl(billingIntegrationRawValue.tokenUrl, [
        Validators.required,
      ]),
      checkInfoUrl: new FormControl(billingIntegrationRawValue.checkInfoUrl, [
        Validators.required,
      ]),
      billPaymentUrl: new FormControl(
        billingIntegrationRawValue.billPaymentUrl,
        [Validators.required]
      ),
      billStatusUrl: new FormControl(billingIntegrationRawValue.billStatusUrl),
      // merchantWalletNumber: new FormControl(billingIntegrationRawValue.merchantWalletNumber),
      commissionAmount: new FormControl(
        billingIntegrationRawValue.commissionAmount,
        [Validators.required]
      ),
    });
  }

  getBillingIntegration(
    form: BillingIntegrationFormGroup
  ): IBillingIntegration | NewBillingIntegration {
    return form.getRawValue() as IBillingIntegration | NewBillingIntegration;
  }

  resetForm(
    form: BillingIntegrationFormGroup,
    billingIntegration: BillingIntegrationFormGroupInput
  ): void {
    const billingIntegrationRawValue = {
      ...this.getFormDefaults(),
      ...billingIntegration,
    };
    form.reset(
      {
        ...billingIntegrationRawValue,
        id: { value: billingIntegrationRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): BillingIntegrationFormDefaults {
    return {
      id: null,
    };
  }

  protected updateForm(billingIntegration: IBillingIntegration): void {
    this.billingIntegration = billingIntegration;
    this.resetForm(this.editForm, billingIntegration);
  }

  previousState(): void {
    window.history.back();
  }
}
