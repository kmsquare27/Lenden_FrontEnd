import { Component, OnInit } from '@angular/core';
import { RestrictedPassword } from '../password-policy.model';
import { PasswordPolicyService } from '../password-policy.service';
import { LazyLoadEvent } from 'primeng/api';
import { FormBuilder, FormGroup } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-restricted-password-list',
  templateUrl: './restricted-password-list.component.html',
  styleUrls: ['./restricted-password-list.component.scss'],
})
export class RestrictedPasswordListComponent implements OnInit {
  restrictedPasswords: RestrictedPassword[] = [];
  isLoading: boolean = false;
  totalRecords: number = 0;
  queryModel = {
    pageSize: 10,
    page: 1,
  };

  selectedPassword: any = null;
  displayDialog: boolean = false;
  updateForm: FormGroup;
  constructor(
    private passwordRestrictionService: PasswordPolicyService,
    private fb: FormBuilder,
    private alertService: AlertService
  ) {
    this.updateForm = this.fb.group({
      platformType: [null],
      active: [false],
    });
  }

  ngOnInit() {
    this.fetchRestrictedPasswords();
  }

  fetchRestrictedPasswords() {
    this.isLoading = true;
    this.passwordRestrictionService.getRestrictedPasswords().subscribe({
      next: (response: any) => {
        this.restrictedPasswords = response.data || [];
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
      },
    });
  }
  loadData(event: LazyLoadEvent) {
    this.queryModel.page = event.first! / event.rows! + 1;
    this.queryModel.pageSize = event.rows!;
    this.fetchRestrictedPasswords();
  }

  editRestriction(password: any): void {
    this.selectedPassword = password;
    this.updateForm.setValue({
      platformType: password.platformType,
      active: password.active,
    });
    this.displayDialog = true;
  }
  onSubmit(): void {
    if (this.updateForm.valid) {
      this.isLoading = true; // Set loading state
      const payload = {
        password: this.selectedPassword.password, // Keep original password
        platformType: Number(this.updateForm.value.platformType), // Ensure it's a number
        isActive: this.updateForm.value.active, // Boolean
      };

      console.log('Updating Password Restriction:', payload);

      setTimeout(() => {
        this.passwordRestrictionService
          .updatePasswordRestriction(payload)
          .subscribe({
            next: (response: any) => {
              this.alertService.showCommonAlertMessage(
                response.responseMessage,
                response.responseCode
              );
              this.isLoading = false;
              this.displayDialog = false; // Close the dialog
            },
            error: (err: any) => {
              console.error('Error updating password restriction', err);
              this.alertService.showCommonAlertMessage(
                'Failed to update password restriction.',
                'ERROR'
              );
              this.isLoading = false;
            },
          });
      }, 1500);
    }
  }
}
