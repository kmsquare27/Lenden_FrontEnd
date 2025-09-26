import { HttpResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { Observable, finalize } from 'rxjs';
import { FileService } from 'src/app/core/services/file.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { UserType } from 'src/app/shared/common/common.constant';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import {
  ITransactionCategory,
  ITransactionCategoryFilter,
} from '../../transaction-category/transaction-category.model';
import { TransactionCategoryService } from '../../transaction-category/transaction-category.service';
import {
  ITransactionFeature,
  NewTransactionFeature,
} from '../transaction-feature.model';
import { TransactionFeatureService } from '../transaction-feature.service';

/**
 * A partial Type with required key is used as form input.
 */
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<
  Omit<T, 'id'>
> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts ITransactionFeature for edit and NewTransactionFeatureFormGroupInput for create.
 */
type TransactionFeatureFormGroupInput =
  | ITransactionFeature
  | PartialWithRequiredKeyOf<NewTransactionFeature>;

type TransactionFeatureFormDefaults = Pick<NewTransactionFeature, 'id'> & {
  isTransactionalFeature: boolean;
};

type TransactionFeatureFormGroupContent = {
  id: FormControl<ITransactionFeature['id'] | NewTransactionFeature['id']>;

  transactionFeatureName: FormControl<
    ITransactionFeature['transactionFeatureName']
  >;
  transactionFeatureNameBangla: FormControl<
    ITransactionFeature['transactionFeatureNameBangla']
  >;
  transactionFeatureCode: FormControl<
    ITransactionFeature['transactionFeatureCode']
  >;

  transactionFeatureIcon: FormControl<
    ITransactionFeature['transactionFeatureIcon']
  >;
  transactionCategoryCode: FormControl<
    ITransactionFeature['transactionCategoryCode']
  >;
  transactionCategoryName: FormControl<
    ITransactionFeature['transactionCategoryName']
  >;
  createDate: FormControl<ITransactionFeature['createDate']>;
  updateDate: FormControl<ITransactionFeature['updateDate']>;
  approvedDate: FormControl<ITransactionFeature['approvedDate']>;
  fileSource: FormControl<ITransactionFeature['fileSource']>;
  rateValueSystem: FormControl<ITransactionFeature['rateValueSystem']>;
  userType: FormControl<ITransactionFeature['userType']>;
  transactionFeatureDescription: FormControl<
    ITransactionFeature['transactionFeatureDescription']
  >;
  section: FormControl<ITransactionFeature['section']>;
  sequence: FormControl<ITransactionFeature['sequence']>;
  isVisibleInApp: FormControl<ITransactionFeature['isVisibleInApp']>;
  isVisibleInWeb: FormControl<ITransactionFeature['isVisibleInWeb']>;
  isVisibleInUssd: FormControl<ITransactionFeature['isVisibleInUssd']>;
  isActive: FormControl<ITransactionFeature['isActive']>;
  isTransactionalFeature: FormControl<
    ITransactionFeature['isTransactionalFeature']
  >;
  agentCommissionRateCard: FormControl<
    ITransactionFeature['agentCommissionRateCard']
  >;
  distributorCommissionRateCard: FormControl<
    ITransactionFeature['distributorCommissionRateCard']
  >;
  isReversible: FormControl<ITransactionFeature['isReversible']>;
  maxReversibleHours: FormControl<ITransactionFeature['maxReversibleHours']>;
  coreFeatureId: FormControl<ITransactionFeature['coreFeatureId']>;
};

export type TransactionFeatureFormGroup =
  FormGroup<TransactionFeatureFormGroupContent>;

@Component({
    selector: 'app-transaction-feature-form',
    templateUrl: './transaction-feature-form.component.html',
    styleUrls: ['./transaction-feature-form.component.scss'],
    standalone: false
})
export class TransactionFeatureFormComponent implements OnInit {
  categoryQueryModel: ITransactionCategoryFilter =
    new ITransactionCategoryFilter(0, -1);
  transactionCategories: ITransactionCategory[] = [];
  // transactionFeatureForm: FormGroup | any;
  isSaving = false;
  transactionFeature: ITransactionFeature | any;
  transactionFeatureCode: any;
  isEditMode = false;
  sampleJson: any =
    '[\n{\n"accountType": "GL",\n"account": "18",\n"transactionType": "C",\n"equation": "T*0+A*0+C*0+V*1"\n},\n{\n"accountType": "GL",\n"account": "17",\n"transactionType": "C",\n"equation": "T*0+A*0+C*1+V*0"\n},\n{\n"accountType": "GL",\n"account": "26",\n"transactionType": "C",\n"equation": "T*0+A*1+C*0+V*0"\n},\n{\n"accountType": "GL",\n"account": "15",\n"transactionType": "D",\n"equation": "T*1+A*0+C*0+V*0"\n}\n]';
  editForm: TransactionFeatureFormGroup =
    this.createTransactionFeatureFormGroup();
  selectedCategory: any;
  previousData: any;
  updatedData: any;
  remarksDetails: any;
  displayData: any;

  yesNoOptions = [
    { label: 'Yes', value: true },
    { label: 'No', value: false },
  ];

  readonly userTypes = UserType;

  constructor(
    protected activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    private fileService: FileService,
    protected transactionFeatureService: TransactionFeatureService,
    protected transactionCategoryService: TransactionCategoryService,
    protected tempRequestService: TempRequestService,
    protected commonService: CommonService
  ) {}

  ngOnInit(): void {
    this.getTransactionCategories();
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
      error: (err: any) => console.log(err),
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

  loadData() {
    this.previousData = {
      userType: this.transactionFeature?.userType,
      transactionFeatureName: this.transactionFeature?.transactionFeatureName,
      transactionFeatureNameBangla:
        this.transactionFeature?.transactionFeatureNameBangla,
      transactionCategoryName: this.transactionFeature?.transactionCategoryName,
      transactionFeatureDescription:
        this.transactionFeature?.transactionFeatureDescription,
      section: this.transactionFeature?.section,
      sequence: this.transactionFeature?.sequence,
      transactionFeatureIcon: this.transactionFeature?.transactionFeatureIcon,
      rateValueSystem: this.transactionFeature?.rateValueSystem,
      agentCommissionRateCard: this.transactionFeature?.agentCommissionRateCard,
      distributorCommissionRateCard:
        this.transactionFeature?.distributorCommissionRateCard,
      createDate: this.transactionFeature?.createDate,
      isVisibleInApp: this.transactionFeature?.isVisibleInApp,
      isVisibleInWeb: this.transactionFeature?.isVisibleInWeb,
      isVisibleInUssd: this.transactionFeature?.isVisibleInUssd,
      isActive: this.transactionFeature?.isActive,
      isTransactionalFeature: this.transactionFeature?.isTransactionalFeature,
      isReversible: this.transactionFeature?.isReversible,
      maxReversibleHours: this.transactionFeature?.maxReversibleHours,
      coreFeatureId: this.transactionFeature?.coreFeatureId,
    };

    this.updatedData = {
      userType: this.editForm?.value.userType,
      transactionFeatureName: this.editForm?.value.transactionFeatureName,
      transactionFeatureNameBangla:
        this.editForm?.value.transactionFeatureNameBangla,
      section: this.editForm?.value.section,
      sequence: this.editForm?.value.sequence,
      transactionFeatureDescription:
        this.editForm?.value.transactionFeatureDescription,
      transactionCategoryName: this.getTransactionCategoryName(
        this.editForm?.value.transactionCategoryCode
      ),
      transactionFeatureIcon: this.editForm?.value.transactionFeatureIcon,
      rateValueSystem: this.editForm?.value.rateValueSystem,
      agentCommissionRateCard: this.editForm?.value.agentCommissionRateCard,
      distributorCommissionRateCard:
        this.editForm?.value.distributorCommissionRateCard,
      createDate: this.editForm?.value.createDate,
      isVisibleInApp: this.editForm?.value.isVisibleInApp,
      isVisibleInWeb: this.editForm?.value.isVisibleInWeb,
      isVisibleInUssd: this.editForm?.value.isVisibleInUssd,
      isActive: this.editForm?.value.isActive,
      isTransactionalFeature: this.editForm?.value.isTransactionalFeature,
      isReversible: this.editForm?.value.isReversible,
      maxReversibleHours: this.editForm?.value.maxReversibleHours,
      coreFeatureId: this.editForm?.value.coreFeatureId,
    };
  }

  submit(): void {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    this.isSaving = true;
    const transactionFeature = this.getTransactionFeature(this.editForm);

    // Validate JSON format for rate cards
    try {
      if (transactionFeature.rateValueSystem) {
        JSON.parse(transactionFeature.rateValueSystem);
      }
      if (transactionFeature.agentCommissionRateCard) {
        JSON.parse(transactionFeature.agentCommissionRateCard);
      }
      if (transactionFeature.distributorCommissionRateCard) {
        JSON.parse(transactionFeature.distributorCommissionRateCard);
      }
    } catch (e) {
      this.isSaving = false;
      this.alertService.showCommonAlertMessage(
        'Invalid JSON format in rate cards'
      );
      return;
    }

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
        this.isSaving = false;
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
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

  createTransactionFeatureFormGroup(
    transactionFeature: TransactionFeatureFormGroupInput = { id: null }
  ): TransactionFeatureFormGroup {
    const transactionFeatureRawValue = {
      ...this.getFormDefaults(),
      ...transactionFeature,
    };
    return new FormGroup<TransactionFeatureFormGroupContent>({
      id: new FormControl(
        { value: transactionFeatureRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      transactionFeatureName: new FormControl(
        transactionFeatureRawValue.transactionFeatureName,
        {
          validators: [
            Validators.required,
            WhiteSpaceValidator.cannotContainOnlySpace,
          ],
        }
      ),
      transactionFeatureNameBangla: new FormControl(
        transactionFeatureRawValue.transactionFeatureNameBangla,
        {
          validators: [
            Validators.required,
            WhiteSpaceValidator.cannotContainOnlySpace,
          ],
        }
      ),
      transactionFeatureCode: new FormControl(
        transactionFeatureRawValue.transactionFeatureCode,
        {
          validators: [WhiteSpaceValidator.cannotContainOnlySpace],
        }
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
      fileSource: new FormControl(),
      rateValueSystem: new FormControl(
        transactionFeatureRawValue.rateValueSystem ?? null
      ),
      section: new FormControl<number | null | undefined>(
        transactionFeatureRawValue.section
      ),
      sequence: new FormControl<number | null | undefined>(
        transactionFeatureRawValue.sequence
      ),
      userType: new FormControl<number | null>(
        transactionFeatureRawValue.userType ?? null
      ),
      transactionFeatureDescription: new FormControl(
        transactionFeatureRawValue.transactionFeatureDescription,
        { validators: [Validators.required] }
      ),
      isVisibleInApp: new FormControl(
        transactionFeatureRawValue.isVisibleInApp ?? false,
        { nonNullable: true }
      ),
      isVisibleInWeb: new FormControl(
        transactionFeatureRawValue.isVisibleInWeb ?? false,
        { nonNullable: true }
      ),
      isVisibleInUssd: new FormControl(
        transactionFeatureRawValue.isVisibleInUssd ?? false,
        { nonNullable: true }
      ),
      isActive: new FormControl(transactionFeatureRawValue.isActive ?? false, {
        nonNullable: true,
      }),
      isTransactionalFeature: new FormControl(
        transactionFeatureRawValue.isTransactionalFeature ?? false,
        { nonNullable: true }
      ),
      agentCommissionRateCard: new FormControl(
        transactionFeatureRawValue.agentCommissionRateCard ?? null
      ),
      distributorCommissionRateCard: new FormControl(
        transactionFeatureRawValue.distributorCommissionRateCard ?? null
      ),
      isReversible: new FormControl(
        transactionFeatureRawValue.isReversible ?? false,
        { nonNullable: true }
      ),
      maxReversibleHours: new FormControl<number | null>(
        transactionFeatureRawValue.maxReversibleHours ?? null
      ),
      coreFeatureId: new FormControl<number | null>(
        transactionFeatureRawValue.coreFeatureId ?? null
      ),
    });
  }

  getTransactionFeature(
    form: TransactionFeatureFormGroup
  ): ITransactionFeature {
    return form.getRawValue() as ITransactionFeature;
  }

  resetForm(
    form: TransactionFeatureFormGroup,
    transactionFeature: TransactionFeatureFormGroupInput
  ): void {
    const transactionFeatureRawValue = {
      ...this.getFormDefaults(),
      ...transactionFeature,
    };
    form.reset(
      {
        ...transactionFeatureRawValue,
        id: { value: transactionFeatureRawValue.id, disabled: true },
        isTransactionalFeature:
          transactionFeatureRawValue.isTransactionalFeature ?? false,
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): TransactionFeatureFormDefaults {
    return {
      id: null,
      isTransactionalFeature: false,
    };
  }

  protected updateForm(transactionFeature: ITransactionFeature): void {
    this.transactionFeature = transactionFeature;
    this.resetForm(this.editForm, transactionFeature);
  }

  protected getTransactionCategories() {
    this.transactionCategoryService.query(this.categoryQueryModel).subscribe({
      next: (res: any) => {
        this.transactionCategories = [...res.data.data];
      },
      error: (err: any) => {
        console.log(err);
      },
    });
  }

  getTransactionCategoryName(transactionCategoryCode: any) {
    return this.transactionCategories.find(
      (el: any) => el.transactionCategoryCode === transactionCategoryCode
    )?.transactionCategoryName;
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
  hasError(controlName: string, errorName: string): boolean {
    const control = this.editForm.get(controlName);
    return (control?.touched && control?.hasError(errorName)) || false;
  }

  getImageUrl(image: string): string {
    return this.commonService.getImageUrl(image);
  }
}
