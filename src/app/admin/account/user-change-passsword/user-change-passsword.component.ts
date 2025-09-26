import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from 'src/app/auth/account.service';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { EncryptionService } from 'src/app/auth/encryption.service';

@Component({
    selector: 'app-user-change-passsword',
    templateUrl: './user-change-passsword.component.html',
    styleUrls: ['./user-change-passsword.component.scss'],
    standalone: false
})
export class UserChangePassswordComponent {
  changePasswordForm: FormGroup = this.fb.group({
    currentPassword: ['', [Validators.required, Validators.minLength(6)]],
    newPassword: ['', [Validators.required, Validators.minLength(6)]],
    confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor(
    private fb: FormBuilder,
    private alertService: AlertService,
    private accountService: AccountService,
    private encryptionService: EncryptionService
  ) {}

  ngOnInit() {
    this.changePasswordForm = this.fb.group(
      {
        currentPassword: ['', [Validators.required, Validators.minLength(6)]],
        newPassword: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', [Validators.required, Validators.minLength(6)]],
      },
      {
        validator: this.customValidator, // Custom validator to check passwords
      }
    );
  }

  customValidator(formGroup: FormGroup) {
    const currentPassword = formGroup.get('currentPassword')?.value;
    const newPassword = formGroup.get('newPassword')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;

    if (currentPassword === newPassword && newPassword !== '') {
      formGroup
        .get('confirmPassword')
        ?.setErrors({ currentEqualsNewPassword: true });
    } else {
      formGroup.get('confirmPassword')?.setErrors(null);
    }

    if (newPassword !== confirmPassword) {
      formGroup.get('confirmPassword')?.setErrors({ passwordsNotMatch: true });
    } else {
      formGroup.get('confirmPassword')?.setErrors(null);
    }
  }

  submit(): void {
    if (this.changePasswordForm.valid) {
      const currentPassword =
        this.changePasswordForm.get('currentPassword')?.value;
      const newPassword = this.changePasswordForm.get('newPassword')?.value;
      const confirmPassword =
        this.changePasswordForm.get('confirmPassword')?.value;

      if (currentPassword != newPassword && newPassword === confirmPassword) {
        const { currentPassword, newPassword, confirmPassword } =
          this.changePasswordForm.value;
        this.accountService
          .changePassword({
            currentPassword: this.encryptionService.encrypt(currentPassword),
            newPassword: this.encryptionService.encrypt(newPassword),
            confirmPassword: this.encryptionService.encrypt(confirmPassword),
          })
          .subscribe({
            next: (res: any) => {
              if (res) {
                this.alertService.showCommonAlertMessage(
                  res.responseMessage,
                  res.responseCode
                );
              }
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
        // this.alertService.showCommonAlertMessage("Current password and new password should not be the same.", 'error');
      } else {
        // this.alertService.showCommonAlertMessage("Password changed successfully.", 'success');
        this.alertService.showCommonAlertMessage(
          'Current password and new password should not be the same.',
          'error'
        );
      }
    }
  }
}
