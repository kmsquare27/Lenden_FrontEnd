import { TempRequestService } from './../../../core/services/temp-request.service';
import { Location } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { WhiteSpaceValidator } from 'src/app/shared/validators/white-space.validator';
import { IUNSanctionedUser, NewUNSanctionedUser } from '../un-sanction.model';
import { UnSanctionService } from './../un-sanction.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { MessageService } from 'primeng/api';
import { finalize, Observable } from 'rxjs';
import { HttpResponse } from '@angular/common/http';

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
type UnSanctionFormGroupInput =
  | IUNSanctionedUser
  | PartialWithRequiredKeyOf<NewUNSanctionedUser>;

type UnSanctionFormDefaults = Pick<NewUNSanctionedUser, 'id'>;

type UnSanctionFormGroupContent = {
  id: FormControl<IUNSanctionedUser['id'] | NewUNSanctionedUser['id']>;

  nid: FormControl<IUNSanctionedUser['nid']>;
  phoneNumber: FormControl<IUNSanctionedUser['phoneNumber']>;
  unscrStartDate: FormControl<IUNSanctionedUser['unscrStartDate']>;

  unscrEndDate: FormControl<IUNSanctionedUser['unscrEndDate']>;
  status: FormControl<IUNSanctionedUser['status']>;
  createDate: FormControl<IUNSanctionedUser['createDate']>;
  updateDate: FormControl<IUNSanctionedUser['updateDate']>;
  approvedDate: FormControl<IUNSanctionedUser['approvedDate']>;
};

export type UnSanctionFormGroup = FormGroup<UnSanctionFormGroupContent>;

@Component({
  selector: 'app-un-sanction-form',
  templateUrl: './un-sanction-form.component.html',
  styleUrls: ['./un-sanction-form.component.scss'],
})
export class UnSanctionFormComponent implements OnInit {
  unSanction: IUNSanctionedUser | any;

  previousData: any;
  updatedData: any;
  remarksDetails: any;
  nid: string | any;
  isEditMode = false;
  isSaving = false;

  unSanctionUser: IUNSanctionedUser | any;
  editForm: UnSanctionFormGroup = this.createUnSanctionFormGroup();
  displayData: any;

  constructor(
    private unSanctionService: UnSanctionService,
    private location: Location,
    private alertService: AlertService,
    protected activatedRoute: ActivatedRoute,
    protected tempRequestService: TempRequestService,
    protected commonService: CommonService,
    protected messageService: MessageService
  ) {}

  ngOnInit(): void {
    this.nid = this.activatedRoute.snapshot.params['nid'] || null;
    console.log('-----params------', this.nid);
    if (this.nid !== null) {
      this.isEditMode = true;
      this.getDetails(this.nid);
    }
    this.activatedRoute.data.subscribe(({ unSanctionUser }) => {
      this.unSanctionUser = unSanctionUser;
      if (unSanctionUser) {
        this.updateForm(unSanctionUser);
      }
    });
  }

  getDetails(nid: string): void {
    this.unSanctionService.find(nid).subscribe({
      next: (res: any) => {
        this.unSanction = res.body.data;
        console.log('---------details-------', this.unSanction);
        this.updateForm(this.unSanction as any);
      },
      error: (err: any) => console.log(err),
    });
  }

  private getFormDefaults(): UnSanctionFormDefaults {
    return {
      id: null,
    };
  }

  protected updateForm(unSanctionUser: IUNSanctionedUser): void {
    this.unSanctionUser = unSanctionUser;
    this.resetForm(this.editForm, unSanctionUser);
  }

  createUnSanctionFormGroup(
    unSanction: UnSanctionFormGroupInput = { id: null }
  ): UnSanctionFormGroup {
    const unSanctionRawValue = {
      ...this.getFormDefaults(),
      ...unSanction,
    };
    return new FormGroup<UnSanctionFormGroupContent>({
      id: new FormControl(
        { value: unSanctionRawValue.id, disabled: true },
        {
          nonNullable: true,
          validators: [Validators.required],
        }
      ),
      nid: new FormControl<string>(unSanctionRawValue.nid ?? '', {
        validators: [
          Validators.required,
          WhiteSpaceValidator.cannotContainOnlySpace,
        ],
      }),
      phoneNumber: new FormControl<string>(
        unSanctionRawValue.phoneNumber ?? '',
        {
          validators: [
            Validators.required,
            WhiteSpaceValidator.cannotContainOnlySpace,
          ],
        }
      ),
      unscrStartDate: new FormControl<string | null>(
        unSanctionRawValue.unscrStartDate ?? null,
        {
          validators: [WhiteSpaceValidator.cannotContainOnlySpace],
        }
      ),
      unscrEndDate: new FormControl<string | null>(
        unSanctionRawValue.unscrEndDate ?? null,
        {
          validators: [Validators.required],
        }
      ),
      status: new FormControl<boolean | null>(
        unSanctionRawValue.status ?? null,
        {
          validators: [Validators.required],
        }
      ),
      createDate: new FormControl(unSanctionRawValue.createDate),
      updateDate: new FormControl(unSanctionRawValue.updateDate),
      approvedDate: new FormControl(unSanctionRawValue.approvedDate),
    });
  }

  resetForm(
    form: UnSanctionFormGroup,
    unsanction: UnSanctionFormGroupInput
  ): void {
    const unSanctionRawValue = {
      ...this.getFormDefaults(),
      ...unsanction,
    };
    form.reset(
      {
        ...unSanctionRawValue,
        id: { value: unSanctionRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  loadData() {
    this.previousData = {
      nid: this.unSanction?.nid,
      phoneNumber: this.unSanction?.phoneNumber,
      unscrStartDate: this.unSanction?.unscrStartDate,
      unscrEndDate: this.unSanction?.unscrEndDate,
      status: this.unSanction?.status,
      createDate: this.unSanction?.createDate,
    };

    this.updatedData = {
      nid: this.editForm?.value.nid,
      phoneNumber: this.editForm?.value.phoneNumber,
      unscrStartDate: this.editForm?.value.unscrStartDate,
      unscrEndDate: this.editForm?.value.unscrEndDate,
      status: this.editForm?.value.status,
      createDate: this.editForm?.value.createDate,
    };

    console.log('Updated data', this.updatedData);
  }

  getUnSanction(form: UnSanctionFormGroup): IUNSanctionedUser {
    return form.getRawValue() as IUNSanctionedUser;
  }

  saveFormData(): void {
    this.loadData();
    this.displayData = JSON.stringify(this.updatedData);
    this.isSaving = true;
    const unsanction = this.getUnSanction(this.editForm);
    console.log('UN Sanctioned Data--->>>', unsanction);

    // If you need to add a name property like in the transaction feature example
    // unsanction['someName'] = this.selectedCategory?.someName;

    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );

      if (this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(
          this.unSanctionService.update(
            unsanction,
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
        this.unSanctionService.create(
          unsanction,
          this.displayData,
          this.remarksDetails
        )
      );
    }
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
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

  previousState(): void {
    window.history.back();
  }
}
