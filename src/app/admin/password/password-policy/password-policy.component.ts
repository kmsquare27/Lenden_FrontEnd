import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PasswordPolicyService } from '../password-policy.service';
import { PasswordPolicy } from '../password-policy.model';

@Component({
  selector: 'app-password-policy',
  templateUrl: './password-policy.component.html',
  styleUrls: ['./password-policy.component.scss'],
})
export class PasswordPolicyComponent {
  policyForm: FormGroup;
  isLoading = true;

  constructor(
    private fb: FormBuilder,
    private policyService: PasswordPolicyService
  ) {
    this.policyForm = this.fb.group({
      minLength: [
        8,
        [Validators.required, Validators.min(8), Validators.max(128)],
      ],
      requireUppercase: [true],
      requireLowercase: [true],
      requireNumber: [true],
      requireSpecialChar: [true],
      passwordHistoryLimit: [3, [Validators.min(0), Validators.max(24)]],
    });
  }

  ngOnInit(): void {
    // this.loadCurrentPolicy();
  }

  // loadCurrentPolicy(): void {
  //   this.policyService.getPasswordPolicy().subscribe({
  //     next: (policy) => {
  //       this.policyForm.patchValue(policy);
  //       this.isLoading = false;
  //     },
  //     error: (err) => {
  //       console.error('Failed to load policy:', err);
  //       this.isLoading = false;
  //     },
  //   });
  // }

  // onSave(): void {
  //   if (this.policyForm.invalid) return;

  //   const formData: PasswordPolicy = this.policyForm.value;
  //   this.policyService.savePasswordPolicy(formData).subscribe({
  //     next: () => alert('Password policy saved successfully!'),
  //     error: (err) => alert('Error saving policy: ' + err.message),
  //   });
  // }

  get minLength() {
    return this.policyForm.get('minLength');
  }
  get passwordHistoryLimit() {
    return this.policyForm.get('passwordHistoryLimit');
  }
}
