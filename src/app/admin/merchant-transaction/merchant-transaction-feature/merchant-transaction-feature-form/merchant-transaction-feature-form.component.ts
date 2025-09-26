import { TempRequestService } from './../../../../core/services/temp-request.service';
import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Observable, finalize } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import {
  IMerchantTransactionCategoryFilter,
  IMerchantTransactionCategory,
} from '../../merchant-transaction-category/merchant-transaction-category.model';
import { MerchantTransactionCategoryService } from '../../merchant-transaction-category/merchant-transaction-category.service';
import {
  IMerchantTransactionFeature,
  NewMerchantTransactionFeature,
} from '../merchant-transaction-feature.model';
import { MerchantTransactionFeatureService } from '../merchant-transaction-feature.service';
import { FileService } from 'src/app/core/services/file.service';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<
  Omit<T, 'id'>
> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IMerchantTransactionFeature for edit and NewMerchantTransactionFeatureFormGroupInput for create.
 */
type MerchantTransactionFeatureFormGroupInput =
  | IMerchantTransactionFeature
  | PartialWithRequiredKeyOf<NewMerchantTransactionFeature>;

type MerchantTransactionFeatureFormDefaults = Pick<
  NewMerchantTransactionFeature,
  'id'
>;

type MerchantTransactionFeatureFormGroupContent = {
  id: FormControl<
    IMerchantTransactionFeature['id'] | NewMerchantTransactionFeature['id']
  >;
  transactionFeatureName: FormControl<
    IMerchantTransactionFeature['transactionFeatureName']
  >;
  transactionFeatureCode: FormControl<
    IMerchantTransactionFeature['transactionFeatureCode']
  >;
  transactionFeatureIcon: FormControl<
    IMerchantTransactionFeature['transactionFeatureIcon']
  >;
  transactionCategoryCode: FormControl<
    IMerchantTransactionFeature['transactionCategoryCode']
  >;
  transactionCategoryName: FormControl<
    IMerchantTransactionFeature['transactionCategoryName']
  >;
  createDate: FormControl<IMerchantTransactionFeature['createDate']>;
  updateDate: FormControl<IMerchantTransactionFeature['updateDate']>;
  approvedDate: FormControl<IMerchantTransactionFeature['approvedDate']>;
  rateValueSystem: FormControl<IMerchantTransactionFeature['rateValueSystem']>;
};

export type MerchantTransactionFeatureFormGroup =
  FormGroup<MerchantTransactionFeatureFormGroupContent>;

@Component({
    selector: 'app-merchant-transaction-feature-form',
    templateUrl: './merchant-transaction-feature-form.component.html',
    styleUrls: ['./merchant-transaction-feature-form.component.scss'],
    standalone: false
})
export class MerchantTransactionFeatureFormComponent {
  categoryQueryModel: IMerchantTransactionCategoryFilter =
    new IMerchantTransactionCategoryFilter(0, -1);
  transactionCategories: IMerchantTransactionCategory[] = [];
  // transactionFeatureForm: FormGroup | null = null;
  isSaving = false;
  transactionFeature: IMerchantTransactionFeature | null = null;
  transactionFeatureCode: any;
  isEditMode = false;
  sampleJson: any =
    '[\n{\n"accountType": "GL",\n"account": "18",\n"transactionType": "C",\n"equation": "T*0+A*0+C*0+V*1"\n},\n{\n"accountType": "GL",\n"account": "17",\n"transactionType": "C",\n"equation": "T*0+A*0+C*1+V*0"\n},\n{\n"accountType": "GL",\n"account": "26",\n"transactionType": "C",\n"equation": "T*0+A*1+C*0+V*0"\n},\n{\n"accountType": "GL",\n"account": "15",\n"transactionType": "D",\n"equation": "T*1+A*0+C*0+V*0"\n}\n]';
  editForm: MerchantTransactionFeatureFormGroup =
    this.createMerchantTransactionFeatureFormGroup();
  selectedCategory: any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    private fileService: FileService,
    protected transactionFeatureService: MerchantTransactionFeatureService,
    protected transactionCategoryService: MerchantTransactionCategoryService,
    protected tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.getMerchantTransactionCategories();
    this.transactionFeatureCode =
      this.activatedRoute.snapshot.params['code'] || null;
    if (this.transactionFeatureCode !== null) {
      this.isEditMode = true;
      this.getDetails(this.transactionFeatureCode);
    }
    this.activatedRoute.data.subscribe(({ transactionFeature }) => {
      this.transactionFeature = transactionFeature;
      if (transactionFeature) {
        this.updateForm(transactionFeature);
      }
    });
  }

  copyJson() {
    this.alertService.showSuccessMessage(
      'Successfully Copied JSON Data',
      'Success'
    );
  }

  getDetails(code: string): void {
    this.transactionFeatureService.find(code).subscribe({
      next: (res: any) => {
        this.transactionFeature = res.body.data;
        this.updateForm(this.transactionFeature as any);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      const formData = new FormData();
      formData.append('file', file);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.editForm?.patchValue({
            transactionFeatureIcon: res.body.data,
          });
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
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

  getTransactionCategoryName(transactionCategoryCode: any) {
    return this.transactionCategories.find(
      (el: any) => el.transactionCategoryCode === transactionCategoryCode
    )?.transactionCategoryName;
  }

  loadData() {
    this.previousData = {
      transactionFeatureName: this.transactionFeature?.transactionFeatureName,
      transactionCategoryName: this.transactionFeature?.transactionCategoryName,
      transactionFeatureIcon: this.transactionFeature?.transactionFeatureIcon,
      rateValueSystem: this.transactionFeature?.rateValueSystem,
      createDate: this.transactionFeature?.createDate,
    };

    this.updatedData = {
      transactionFeatureName: this.editForm?.value.transactionFeatureName,
      transactionCategoryName: this.getTransactionCategoryName(
        this.editForm?.value.transactionCategoryCode
      ),
      transactionFeatureIcon: this.editForm?.value.transactionFeatureIcon,
      rateValueSystem: this.editForm?.value.rateValueSystem,
      createDate: this.editForm?.value.createDate,
    };
  }

  submit(): void {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    this.isSaving = true;
    const transactionFeature = this.getMerchantTransactionFeature(
      this.editForm
    );
    transactionFeature['transactionCategoryName'] =
      this.selectedCategory?.transactionCategoryName;
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      if (this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(
          this.transactionFeatureService.update(
            transactionFeature,
            this.displayData,
            this.remarksDetails
          )
        );
      } else {
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
        this.isSaving = false;
      }
    } else {
      this.remarksDetails = 'New data has been created';
      this.subscribeToSaveResponse(
        this.transactionFeatureService.create(
          transactionFeature,
          this.displayData,
          this.remarksDetails
        )
      );
    }
  }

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

  createMerchantTransactionFeatureFormGroup(
    transactionFeature: MerchantTransactionFeatureFormGroupInput = { id: null }
  ): MerchantTransactionFeatureFormGroup {
    const transactionFeatureRawValue = {
      ...this.getFormDefaults(),
      ...transactionFeature,
    };
    return new FormGroup<MerchantTransactionFeatureFormGroupContent>({
      id: new FormControl(
        { value: transactionFeatureRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      transactionFeatureName: new FormControl(
        transactionFeatureRawValue.transactionFeatureName,
        { validators: [Validators.required] }
      ),
      transactionFeatureCode: new FormControl(
        transactionFeatureRawValue.transactionFeatureCode,
        { validators: [Validators.required] }
      ),
      transactionFeatureIcon: new FormControl(
        transactionFeatureRawValue.transactionFeatureIcon,
        { validators: [Validators.required] }
      ),
      transactionCategoryCode: new FormControl(
        transactionFeatureRawValue.transactionCategoryCode,
        { validators: [Validators.required] }
      ),
      transactionCategoryName: new FormControl(
        transactionFeatureRawValue.transactionCategoryName
      ),
      createDate: new FormControl(transactionFeatureRawValue.createDate),
      updateDate: new FormControl(transactionFeatureRawValue.updateDate),
      approvedDate: new FormControl(transactionFeatureRawValue.approvedDate),
      rateValueSystem: new FormControl(
        transactionFeatureRawValue.rateValueSystem
      ),
    });
  }

  getMerchantTransactionFeature(
    form: MerchantTransactionFeatureFormGroup
  ): IMerchantTransactionFeature {
    return form.getRawValue() as IMerchantTransactionFeature;
  }

  resetForm(
    form: MerchantTransactionFeatureFormGroup,
    transactionFeature: MerchantTransactionFeatureFormGroupInput
  ): void {
    const transactionFeatureRawValue = {
      ...this.getFormDefaults(),
      ...transactionFeature,
    };
    form.reset(
      {
        ...transactionFeatureRawValue,
        id: { value: transactionFeatureRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): MerchantTransactionFeatureFormDefaults {
    return {
      id: null,
    };
  }

  protected updateForm(transactionFeature: IMerchantTransactionFeature): void {
    this.transactionFeature = transactionFeature;
    this.resetForm(this.editForm, transactionFeature);
  }

  protected getMerchantTransactionCategories() {
    this.transactionCategoryService.query(this.categoryQueryModel).subscribe({
      next: (res: any) => {
        this.transactionCategories = [...res.data.data];
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  protected onTransactionCategorySelect(event: any): void {
    const selectedCategoryCode = event.value;
    this.selectedCategory = this.transactionCategories.find(
      (category) => category.transactionCategoryCode === selectedCategoryCode
    );
  }

  previousState(): void {
    window.history.back();
  }
}
