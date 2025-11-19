import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { GlAccountService } from '../gl-account.service';
import { catchError, forkJoin, of } from 'rxjs';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';
import { GlAccountEditPayload, IGlAccount } from '../gl-account.model';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Component({
  selector: 'app-gl-account-form',
  templateUrl: './gl-account-form.component.html',
  styleUrls: ['./gl-account-form.component.scss'],
})
export class GlAccountFormComponent implements OnInit {
  glAccountForm: FormGroup | any;
  glAccountDetails: IGlAccount | null = null;

  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  isEditMode = false;

  accountTypeList: any[] = [];
  usageList: any[] = [];
  parentsList: any[] = [];

  res2: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private glAccountService: GlAccountService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.initiateForm();

    const id = this.activatedRoute.snapshot.params['id'] || null;

    if (id !== null) {
      this.isEditMode = true;
      this.getDetails(id);
    }

    this.getDropDowns();
  }

  private getDropDowns() {
    forkJoin({
      glAccountResponse: this.glAccountService
        .getAllGlAccount()
        .pipe(catchError((error) => of(error))),
      typeResponse: this.glAccountService
        .getAllGlAccountTypes()
        .pipe(catchError((error) => of(error))),
      usageResponse: this.glAccountService
        .getAllGlAccountUsages()
        .pipe(catchError((error) => of(error))),
    }).subscribe({
      next: (res: any) => {
        this.accountTypeList = res.typeResponse.body.data;
        this.usageList = res.usageResponse.body.data;
        // this.parentsList = res.glAccountResponse.body.data;
        this.res2 = res;
        this.getParent();
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });

    this.initiateForm();
  }

  getParent() {
    this.parentsList = [];
    this.parentsList = this.res2.glAccountResponse.body.data.filter(
      (item: any) => {
        return (
          item.usage.value === 'HEADER' &&
          item.type.id === this.glAccountForm.get('type').value
        );
      }
    );
  }

  initiateForm() {
    this.glAccountForm = this.fb.group({
      name: ['', Validators.required],
      glCode: ['', Validators.required],
      disabled: true,
      manualEntriesAllowed: true,
      description: [''],
      usage: [null, Validators.required],
      type: [null, Validators.required],
      parentId: [''],
    });
  }

  getDetails(id: any): void {
    this.glAccountService.getGlAccountDetails(id).subscribe({
      next: (res: any) => {
        const responseData = res.body.data;

        this.glAccountDetails = responseData;

        this.updateForm(this.glAccountDetails);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  updateForm(glAccountDetails: any) {
    this.glAccountForm.patchValue({
      id: glAccountDetails.id,
      name: glAccountDetails.name,
      glCode: glAccountDetails.glCode,
      disabled: glAccountDetails?.disabled ? false : true,
      manualEntriesAllowed: glAccountDetails.manualEntriesAllowed,
      description: glAccountDetails.description,
      type: glAccountDetails.type ? glAccountDetails.type.id : null,
      usage: glAccountDetails.usage ? glAccountDetails.usage.id : null,
      parentId: glAccountDetails.parentId,
    });

    // Disable fields that should be read-only in edit mode
    if (this.isEditMode) {
      this.glAccountForm.get('glCode')?.disable();
      this.glAccountForm.get('type')?.disable();
      this.glAccountForm.get('usage')?.disable();
      this.glAccountForm.get('parentId')?.disable();
    }
  }

  loadData() {
    this.previousData = {
      accountName: this.glAccountDetails?.name,
      glCode: this.glAccountDetails?.glCode,
      type: this.glAccountDetails?.type?.value,
      parent:
        this.res2.glAccountResponse.body.data.find((item: any) => {
          return item.id === this.glAccountDetails?.parentId;
        })?.name || null,
      usage: this.glAccountDetails?.usage?.value,
      status: this.glAccountDetails?.disabled ? false : true,
      manualEntry: this.glAccountDetails?.manualEntriesAllowed,
      description: this.glAccountDetails?.description,
    };

    // Use getRawValue() to include disabled form controls
    const formValue = this.glAccountForm.getRawValue();

    this.updatedData = {
      accountName: formValue.name,
      glCode: formValue.glCode,
      type:
        this.res2.glAccountResponse.body.data.find((item: any) => {
          return item.type.id === formValue.type;
        })?.type.value || null,
      usage:
        this.res2.glAccountResponse.body.data.find((item: any) => {
          return item.usage.id === formValue.usage;
        })?.usage.value || null,
      status: formValue.disabled,
      manualEntry: formValue.manualEntriesAllowed,
      description: formValue.description,
      parent:
        this.res2.glAccountResponse.body.data.find((item: any) => {
          return item.id === formValue.parentId;
        })?.name || null,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  create() {
    this.loadData();
    this.remarksDetails = 'New Gl Account has been created';
    this.glAccountService
      .createGlAccount(
        this.glAccountForm.value,
        this.displayData,
        this.remarksDetails
      )
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showSuccessMessage();
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          }
          this.router.navigate(['/admin', 'gl-account']);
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
    const formData = new GlAccountEditPayload();
    // Use getRawValue() to include disabled form controls
    const formValue = this.glAccountForm.getRawValue();

    formData.id = this.glAccountDetails?.id;
    formData.name = formValue.name || this.glAccountDetails?.name;
    formData.glCode = formValue.glCode || this.glAccountDetails?.glCode;
    formData.disabled = formValue.disabled ? false : true;
    formData.manualEntriesAllowed = formValue.manualEntriesAllowed || false;
    formData.type = formValue.type || (this.glAccountDetails?.type ? this.glAccountDetails.type.id : null);
    formData.usage = formValue.usage || (this.glAccountDetails?.usage ? this.glAccountDetails?.usage.id : null);
    formData.parentId = formValue.parentId || (this.glAccountDetails?.parentId ? this.glAccountDetails?.parentId : null);
    formData.description = formValue.description;

    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    if (this.remarksDetails.startsWith('F')) {
      this.glAccountService
        .updateGlAccount(formData, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin', 'gl-account']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }

  previousState(): void {
    window.history.back();
  }
}
