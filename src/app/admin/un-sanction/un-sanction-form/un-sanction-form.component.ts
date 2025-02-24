import { Status } from './../../campaign/campaign.model';
import { Subject } from 'rxjs';
import { UnSanctionService } from './../un-sanction.service';
import { Component, OnInit } from '@angular/core';
import { IUNSanctionedUser, NewUNSanctionedUser } from '../un-sanction.model';
import { Location } from '@angular/common';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ActivatedRoute } from '@angular/router';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { WhiteSpaceValidator } from 'src/app/shared/validators/white-space.validator';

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
  nid: string | any;
  isEditMode = false;
  isSaving = false;

  unSanctionUser: IUNSanctionedUser | any;
  editForm: UnSanctionFormGroup = this.createUnSanctionFormGroup();

  constructor(
    private unSanctionService: UnSanctionService,
    private location: Location,
    private alertService: AlertService,
    protected activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.nid = this.activatedRoute.snapshot.params['nid'] || null;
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
    transactionFeature: UnSanctionFormGroupInput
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

  saveFormData(): void {
    this.unSanctionService.saveUnSanctionInfo(this.unSanction).subscribe({
      next: (res) => {
        if (res.responseCode.startsWith('S')) {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          this.location.back();
        } else {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  previousState(): void {
    window.history.back();
  }
}
