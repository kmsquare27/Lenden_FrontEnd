import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators, FormBuilder, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { CounterService } from '../counter-management.service';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ActivatedRoute } from '@angular/router';


export function passwordValidator(): ValidatorFn {
	return (control: AbstractControl): ValidationErrors | null => {
	  if (!control.value) {
		return { 'required': true };
	  }
  
	  const lowercaseRegex = /^(?=.*[a-z])/;
	  const uppercaseRegex = /^(?=.*[A-Z])/;
	  const numericRegex = /^(?=.*[0-9])/;
	  const specialCharRegex = /^(?=.*[#?!@$%^&*-])/;
	  const lengthRegex = /^.{8,}$/;
  
	  const isLowercaseValid = lowercaseRegex.test(control.value);
	  const isUppercaseValid = uppercaseRegex.test(control.value);
	  const isNumericValid = numericRegex.test(control.value);
	  const isSpecialCharValid = specialCharRegex.test(control.value);
	  const isLengthValid = lengthRegex.test(control.value);
  
	  if (!isLowercaseValid || !isUppercaseValid || !isNumericValid || !isSpecialCharValid || !isLengthValid) {
		return { 'criteriaNotMet': true };
	  }
  
	  return null;
	};
  }

@Component({
    selector: 'app-counter-change-password',
    templateUrl: './counter-change-password.component.html',
    styleUrls: ['./counter-change-password.component.scss'],
    standalone: false
})
export class CounterChangePasswordComponent {
  userName:any;
  displayData:any;
  remarksDetails: any;
  changePasswordForm: FormGroup = this.fb.group({
    userName: [''],
    newPassword: ['', [Validators.required]],
    confirmPassword: ['', Validators.required],
  });

  constructor(
    private fb: FormBuilder,
    private alertService: AlertService,
    private counterService: CounterService,
    private activatedRoute: ActivatedRoute,
  ) { }

  ngOnInit() {
    this.userName = this.activatedRoute?.snapshot?.params['userName'] || null;

    this.changePasswordForm = this.fb.group({
      userName: [''],
      newPassword: ['', [Validators.required, passwordValidator()]],
      confirmPassword: ['', [Validators.required, passwordValidator()]],
    }, {
      validator: this.customValidator
    });
  }

  customValidator(formGroup: FormGroup) {
    const newPassword = formGroup.get('newPassword')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;

    if (newPassword !== '') {
      formGroup.get('confirmPassword')?.setErrors({ currentEqualsNewPassword: true });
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
      const newPassword = this.changePasswordForm.get('newPassword')?.value;
      const confirmPassword = this.changePasswordForm.get('confirmPassword')?.value;

      this.changePasswordForm.controls['userName'].setValue(this.userName);

      this.displayData = JSON.stringify(this.changePasswordForm.value);
      
      console.log(this.displayData);
      

      this.remarksDetails= "Counter Password Changed";
      
      if (newPassword === confirmPassword) {
        this.counterService.changePassword(this.changePasswordForm.value, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            console.log(res);
            if (res) {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            }
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          }
        });
      } else {
        this.alertService.showCommonAlertMessage("Current password and new password should not be the same.", 'error');
      }
    }
  }
}
