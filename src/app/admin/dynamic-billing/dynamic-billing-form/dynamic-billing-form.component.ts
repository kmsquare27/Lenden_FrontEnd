import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { IDynamicBilling, NewDynamicBilling } from '../dynamic-billing.model';
import { DynamicBillingService } from '../dynamic-billing.service';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IDynamicBilling for edit and NewDynamicBillingFormGroupInput for create.
 */
type DynamicBillingFormGroupInput = IDynamicBilling | PartialWithRequiredKeyOf<NewDynamicBilling>;

type DynamicBillingFormGroupContent = {
  id: FormControl<IDynamicBilling['id'] | NewDynamicBilling['id']>;
  featureCode: FormControl<IDynamicBilling['featureCode']>;
  aggregatorCode: FormControl<IDynamicBilling['aggregatorCode']>;
  formType: FormControl<IDynamicBilling['formType']>;
  fieldType: FormControl<IDynamicBilling['fieldType']>;
  required: FormControl<IDynamicBilling['required']>;
  validationRegex: FormControl<IDynamicBilling['validationRegex']>;
  fieldName: FormControl<IDynamicBilling['fieldName']>;
  fieldLabel: FormControl<IDynamicBilling['fieldLabel']>;
  datasource: FormControl<IDynamicBilling['datasource']>;
  status: FormControl<IDynamicBilling['status']>;
  displayText: FormControl<IDynamicBilling['displayText']>;
  defaultValue: FormControl<IDynamicBilling['defaultValue']>;
  displayOrder: FormControl<IDynamicBilling['displayOrder']>;
  unique: FormControl<IDynamicBilling['unique']>;
  hidden: FormControl<IDynamicBilling['hidden']>;
  savable: FormControl<IDynamicBilling['savable']>;
  readable: FormControl<IDynamicBilling['readable']>;
};

type DynamicBillingFormDefaults = Pick<NewDynamicBilling, 'id'>;

export type DynamicBillingFormGroup = FormGroup<DynamicBillingFormGroupContent>;

@Component({
    selector: 'app-dynamic-billing-form',
    templateUrl: './dynamic-billing-form.component.html',
    styleUrls: ['./dynamic-billing-form.component.scss'],
    standalone: false
})
export class DynamicBillingFormComponent {
  dynamicBillingForm: FormGroup | null = null;
  isSaving = false;
  dynamicBilling: IDynamicBilling | null = null;

  editForm: DynamicBillingFormGroup = this.createDynamicBillingFormGroup();
  transactionCategories: any  = [];
  selectedCategory: any;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected  dynamicBillingService: DynamicBillingService,
  ) { }

  ngOnInit(): void {
    this.activatedRoute.data.subscribe(({ dynamicBilling }) => {
      this.dynamicBilling = dynamicBilling;
      if (dynamicBilling) {
        this.updateForm(dynamicBilling);
      }
    });
  }

  submit(): void {
    this.isSaving = true;
    const dynamicBilling = this.getDynamicBilling(this.editForm);
    if (dynamicBilling.id !== null) {
      this.subscribeToSaveResponse(this.dynamicBillingService.update(dynamicBilling));
    } else {
      this.subscribeToSaveResponse(this.dynamicBillingService.create(dynamicBilling));
    }
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<IDynamicBilling>>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: () => this.onSaveSuccess(),
      error: () => this.onSaveError(),
    });
  }

  protected onSaveSuccess(): void {
    this.previousState();
  }

  protected onSaveError(): void {
    // Api for inheritance.
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }

  createDynamicBillingFormGroup(dynamicBilling: DynamicBillingFormGroupInput = { id: null }): DynamicBillingFormGroup {
    const dynamicBillingRawValue = {
      ...this.getFormDefaults(),
      ...dynamicBilling,
    };
    return new FormGroup<DynamicBillingFormGroupContent>({
      id: new FormControl(
        { value: dynamicBillingRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),

      featureCode: new FormControl(dynamicBillingRawValue.featureCode),
      aggregatorCode: new FormControl(dynamicBillingRawValue.aggregatorCode),
      formType: new FormControl(dynamicBillingRawValue.formType),
      fieldType: new FormControl(dynamicBillingRawValue.fieldType),
      required: new FormControl(dynamicBillingRawValue.required),
      validationRegex: new FormControl(dynamicBillingRawValue.validationRegex),
      fieldName: new FormControl(dynamicBillingRawValue.fieldName),
      fieldLabel: new FormControl(dynamicBillingRawValue.fieldLabel),
      datasource: new FormControl(dynamicBillingRawValue.datasource),
      status: new FormControl(dynamicBillingRawValue.status),
      displayText: new FormControl(dynamicBillingRawValue.displayText),
      defaultValue: new FormControl(dynamicBillingRawValue.defaultValue),
      displayOrder: new FormControl(dynamicBillingRawValue.displayOrder),
      unique: new FormControl(dynamicBillingRawValue.unique),
      hidden: new FormControl(dynamicBillingRawValue.hidden),
      savable: new FormControl(dynamicBillingRawValue.savable),
      readable: new FormControl(dynamicBillingRawValue.readable),
    });
  }

  getDynamicBilling(form: DynamicBillingFormGroup): IDynamicBilling | NewDynamicBilling {
    return form.getRawValue() as IDynamicBilling | NewDynamicBilling;
  }

  resetForm(form: DynamicBillingFormGroup, dynamicBilling: DynamicBillingFormGroupInput): void {
    const dynamicBillingRawValue = { ...this.getFormDefaults(), ...dynamicBilling };
    form.reset(
      {
        ...dynamicBillingRawValue,
        id: { value: dynamicBillingRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }


  private getFormDefaults(): DynamicBillingFormDefaults {
    return {
      id: null,
    };
  }

  protected updateForm(dynamicBilling: IDynamicBilling): void {
    this.dynamicBilling = dynamicBilling;
    this.resetForm(this.editForm, dynamicBilling);
  }

  previousState(): void {
    window.history.back();
  }
}
