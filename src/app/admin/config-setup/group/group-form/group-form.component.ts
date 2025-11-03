import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { GroupService } from '../group.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';

@Component({
  selector: 'app-group-form',
  templateUrl: './group-form.component.html',
})
export class GroupFormComponent implements OnInit, OnDestroy {
  groupForm: FormGroup;
  isEditMode = false;
  originalGroup: any = null;
  isLoading = false;
  isSubmitting = false;
  userTypeOptions: { label: string; value: number }[] = [];

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ref: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private groupService: GroupService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {
    this.groupForm = this.createForm();
  }

  ngOnInit(): void {
    this.userTypeOptions = USER_TYPE_LIST.map((item) => ({
      label: item.label,
      value: Number(item.value),
    }));

    if (this.config.data?.group) {
      this.isEditMode = true;
      this.originalGroup = this.config.data.group;
      this.groupForm.patchValue(this.config.data.group);

      // Disable groupCode in edit mode
      this.groupForm.get('groupCode')?.disable();
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      groupName: ['', [Validators.required, Validators.maxLength(100)]],
      userType: ['', Validators.required],
      groupCode: [''],
    });
  }

  onSubmit(): void {
    if (this.groupForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.groupForm.getRawValue();

      let operation;
      if (this.isEditMode) {
        const updatedGroup = {
          groupCode: this.originalGroup.groupCode,
          groupName: this.groupForm.value.groupName,
          userType: this.groupForm.value.userType,
        };

        const remarksDetails = this.tempRequestService.compareChanges(
          this.originalGroup,
          updatedGroup
        );

        const displayData = JSON.stringify(updatedGroup);
        operation = this.groupService.makeRequestUpdateGroup(updatedGroup, displayData, remarksDetails);
      } else {
        const remarksDetails = 'New group has been created';
        const displayData = JSON.stringify({
          groupName: formData.groupName,
          userType: formData.userType,
        });

        operation = this.groupService.makeRequestCreateGroup(formData, displayData, remarksDetails);
      }

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (res && res.body && res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            const message = this.isEditMode
              ? 'Group updated successfully'
              : 'Group created successfully';
            this.alertService.showSuccessMessage(message);
            this.ref.close(res);
            return;
          }

          if (res && res.body && res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showErrorMessage(res.body.responseMessage || 'Operation failed');
          }
        },
        error: (err: any) => {
          this.isSubmitting = false;
          this.alertService.showErrorMessage('Failed to save group');
        },
      });
    } else {
      this.markFormGroupTouched();
    }
  }

  onCancel(): void {
    this.ref.close();
  }

  private markFormGroupTouched(): void {
    Object.keys(this.groupForm.controls).forEach((key) => {
      const control = this.groupForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.groupForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return `${this.getFieldLabel(fieldName)} is required`;
      }
      if (control.errors['maxlength']) {
        return `${this.getFieldLabel(fieldName)} exceeds maximum length`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      groupName: 'Group Name',
      userType: 'User Type',
      groupCode: 'Group Code',
    };
    return labels[fieldName] || fieldName;
  }
}
