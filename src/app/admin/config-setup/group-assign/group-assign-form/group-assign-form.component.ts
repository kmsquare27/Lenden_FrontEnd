import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { Subject, takeUntil } from 'rxjs';
import { GroupAssignService } from '../group-assign.service';
import { DefaultGroupRuleService } from '../../default-group-rule/default-group-rule.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { USER_TYPE_LIST } from 'src/app/shared/common/common.constant';

@Component({
  selector: 'app-group-assign-form',
  templateUrl: './group-assign-form.component.html',
})
export class GroupAssignFormComponent implements OnInit, OnDestroy {
  groupAssignForm: FormGroup;
  isEditMode = false;
  originalGroupAssign: any = null;
  isLoading = false;
  isSubmitting = false;
  selectedUserType: any = null;

  userTypes: Array<{ label: string; value: any }> = [];
  users: Array<{ label: string; value: any }> = [];
  groups: Array<{ label: string; value: any }> = [];

  unsubscribe$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private ref: DynamicDialogRef,
    private config: DynamicDialogConfig,
    private groupAssignService: GroupAssignService,
    private defaultGroupRuleService: DefaultGroupRuleService,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {
    this.groupAssignForm = this.createForm();
  }

  ngOnInit(): void {
    // Load user types dropdown from USER_TYPE_LIST
    this.userTypes = USER_TYPE_LIST.map((u: any) => ({
      label: u.label,
      value: Number(u.value),
    }));

    // Set edit mode first so disabled state is applied
    if (this.config.data?.groupAssign) {
      this.isEditMode = true;
      this.originalGroupAssign = this.config.data.groupAssign;
    }

    // Patch form values and disable userId if in edit mode
    if (this.isEditMode) {
      this.groupAssignForm.get('userId')?.disable();
      this.groupAssignForm.get('userId')?.updateValueAndValidity();

      this.selectedUserType = +this.config.data?.groupAssign?.userType;

      this.onUserTypeChange();
      this.groupAssignForm.patchValue(this.config.data.groupAssign);
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }

  private createForm(): FormGroup {
    return this.fb.group({
      userId: ['', [Validators.required, Validators.maxLength(15)]],
      groupCode: ['', Validators.required],
      active: [true],
    });
  }

  private loadUsers(userType: string): void {
    if (this.isEditMode) {
      this.users = [
        {
          label: `${this.config.data.groupAssign.userId} (${
            this.userTypes.find(
              (ut) => ut.value === this.config.data.groupAssign.userType
            )?.label || 'N/A'
          })`,
          value: this.config.data.groupAssign.userId,
        },
      ];

      this.groupAssignForm.get('userType')?.setValue(this.selectedUserType);
      return;
    }

    this.groupAssignService
      .getUsersNotInGroupAssignment(userType)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const list = res?.data ?? res ?? [];
          this.users = (list || []).map((u: any) => ({
            label: `${u.userIdentity} (${u.userTypeName})`,
            value: u.userIdentity,
          }));
        },
        error: (err: any) => {
          // this.alertService.showErrorMessage('Failed to load users for assignment');
        },
      });
  }

  loadGroups(userType: any): void {
    this.defaultGroupRuleService
      .getGroupsByUserType(userType)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (res: any) => {
          const list = res?.data ?? res ?? [];
          this.groups = (list || []).map((g: any) => ({
            label: g.groupName || g.groupCode || g.name || `${g.groupCode}`,
            value: g.groupCode ?? g.id ?? g.code,
          }));
          this.groupAssignForm.patchValue(this.config.data.groupAssign);
        },
        error: (err: any) => {
          // this.alertService.showErrorMessage('Failed to load groups for selected user type');
        },
      });
  }

  onUserTypeChange(): void {
    // Clear users and groups when user type changes
    this.users = [];
    this.groups = [];
    this.groupAssignForm.patchValue({ userId: '', groupCode: '' });

    if (this.selectedUserType) {
      this.loadUsers(this.selectedUserType);
      this.loadGroups(this.selectedUserType);
    }
  }

  onUserChange(userId: any): void {
    this.groupAssignForm.patchValue({ groupCode: '' });
  }

  onSubmit(): void {
    if (this.groupAssignForm.valid && !this.isSubmitting) {
      this.isSubmitting = true;
      const formData = this.groupAssignForm.getRawValue();

      let operation;
      if (this.isEditMode) {
        const updatedGroupAssign = {
          id: this.originalGroupAssign.id,
          groupCode: this.groupAssignForm.value.groupCode,
          active: this.groupAssignForm.value.active,
        };

        const remarksDetails = this.tempRequestService.compareChanges(
          this.originalGroupAssign,
          updatedGroupAssign
        );

        const displayData = JSON.stringify(updatedGroupAssign);
        operation = this.groupAssignService.makeRequestUpdateGroupAssign(
          updatedGroupAssign,
          displayData,
          remarksDetails
        );
      } else {
        const remarksDetails = 'New group assignment has been created';
        const displayData = JSON.stringify({
          userId: formData.userId,
          groupCode: formData.groupCode,
          active: formData.active,
        });

        operation = this.groupAssignService.makeRequestCreateGroupAssign(
          formData,
          displayData,
          remarksDetails
        );
      }

      operation.pipe(takeUntil(this.unsubscribe$)).subscribe({
        next: (res: any) => {
          this.isSubmitting = false;
          if (
            res &&
            res.body &&
            res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            const message = this.isEditMode
              ? 'Group assignment updated successfully'
              : 'Group assignment created successfully';
            this.alertService.showSuccessMessage(message);
            this.ref.close(res);
            return;
          }

          if (
            res &&
            res.body &&
            res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL
          ) {
            this.alertService.showErrorMessage(
              res.body.responseMessage || 'Operation failed'
            );
          }
        },
        error: (err: any) => {
          this.isSubmitting = false;
          this.alertService.showErrorMessage('Failed to save group assignment');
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
    Object.keys(this.groupAssignForm.controls).forEach((key) => {
      const control = this.groupAssignForm.get(key);
      control?.markAsTouched();
    });
  }

  getFieldError(fieldName: string): string {
    const control = this.groupAssignForm.get(fieldName);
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
      userType: 'User Type',
      userId: 'User Identity',
      groupCode: 'Group',
      active: 'Active',
    };
    return labels[fieldName] || fieldName;
  }
}
