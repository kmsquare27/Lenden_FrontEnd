import { Component } from '@angular/core';
import {
  FormControl,
  FormGroup,
  Validators,
  FormBuilder,
  AbstractControl,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CounterService } from '../counter-management.service';
import { MerchantService } from '../../merchant/merchant.service';
import { IMerchantRegisteredFilter } from '../../merchant/merchant-registered/merchant-registered.model';
import { ICounterForm } from '../counter-management.model';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { MOBILE_NUM_REGEX } from 'src/app/shared/common/common.constant';

export function passwordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return { required: true };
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

    if (
      !isLowercaseValid ||
      !isUppercaseValid ||
      !isNumericValid ||
      !isSpecialCharValid ||
      !isLengthValid
    ) {
      return { criteriaNotMet: true };
    }

    return null;
  };
}

@Component({
    selector: 'app-counter-form',
    templateUrl: './counter-form.component.html',
    styleUrls: ['./counter-form.component.scss'],
    standalone: false
})
export class CounterFormComponent {
  counterForm: FormGroup | any;
  displayData: any;
  remarksDetails: any;
  merchantList: any = [];
  isLoadingMerchants: boolean = false;
  isPasswordInputFocused: boolean = false;
  isPasswordValid: boolean = false;
  isEditMode = false;
  counterDetails: ICounterForm | null = null;
  previousData: any;
  updatedData: any;
  userName: any;

  lowercaseRegex = /^(?=.*[a-z])/;
  uppercaseRegex = /^(?=.*[A-Z])/;
  numericRegex = /^(?=.*[0-9])/;
  specialCharRegex = /^(?=.*[#?!@$%^&*-])/;
  lengthRegex = /^.{8,}$/;

  smsReceiverType = [
    { name: 'MERCHANT', value: 1 },
    { name: 'COUNTER', value: 2 },
    { name: 'BOTH', value: 3 },
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private counterService: CounterService,
    private merchantService: MerchantService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.userName = this.activatedRoute?.snapshot?.params['userName'] || null;
    if (this.userName !== null) {
      this.isEditMode = true;
      this.getDetails(this.userName);
    }
    this.getRegisteredMerchantList();
    this.initializeForm();
  }

  getDetails(userName: any): void {
    this.counterService.detailsByUsername(userName).subscribe({
      next: (res: any) => {
        const responseData = res.data;

        this.counterDetails = responseData;

        this.updateForm(this.counterDetails);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  initializeForm() {
    this.counterForm = this.fb.group({
      merchantIdentity: ['', Validators.required],
      userName: ['', [Validators.required, this.noWhitespaceValidator]],
      counterName: ['', Validators.required],
      password: [''],
      email: [''],
      mobileNo: [
        '',
        [Validators.required, Validators.pattern(MOBILE_NUM_REGEX)],
      ],
      smsReceiverType: ['', Validators.required],
      //   isActive:[true] ,
    });

    if (!this.isEditMode) {
      this.counterForm
        .get('password')
        ?.setValidators([Validators.required, passwordValidator()]);
    }

    this.counterForm.get('password')?.updateValueAndValidity();
  }

  noWhitespaceValidator(control: FormControl): ValidationErrors | null {
    const value = control.value || '';
    const hasWhitespace = /\s/.test(value);

    return hasWhitespace ? { whitespace: true } : null;
  }

  getSmsReceiverTypeName(value: any) {
    const type = this.smsReceiverType.find((item) => item.value === value);
    return type ? type.name : 'Unknown';
  }

  updateForm(counterDetails: any) {
    this.counterForm?.patchValue({
      merchantIdentity: counterDetails?.merchantIdentity,
      userName: counterDetails?.userName,
      counterName: counterDetails?.counterName,
      password: counterDetails?.password,
      email: counterDetails?.email,
      mobileNo: counterDetails?.mobileNo,
      smsReceiverType: counterDetails?.smsReceiverType,
      //   isActive: counterDetails?.isActive,
    });
  }

  loadData() {
    this.previousData = {
      merchantIdentity: this.counterDetails?.merchantIdentity,
      userName: this.counterDetails?.userName,
      counterName: this.counterDetails?.counterName,
      password: this.counterDetails?.password,
      email: this.counterDetails?.email,
      mobileNo: this.counterDetails?.mobileNo,
      smsReceiverType: this.getSmsReceiverTypeName(
        this.counterDetails?.smsReceiverType
      ),
      // isActive: this.counterDetails?.isActive,
    };

    this.updatedData = {
      merchantIdentity: this.counterForm?.value.merchantIdentity,
      userName: this.counterForm?.value.userName,
      counterName: this.counterForm?.value.counterName,
      password: this.counterForm?.value.password,
      email: this.counterForm?.value.email,
      mobileNo: this.counterForm?.value.mobileNo,
      smsReceiverType: this.getSmsReceiverTypeName(
        this.counterForm?.value.smsReceiverType
      ),
      //   isActive: this.counterForm?.value.isActive,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  showPasswordSuggestions() {
    this.isPasswordInputFocused = true;
  }

  hidePasswordSuggestions() {
    this.isPasswordInputFocused = false;
  }

  checkAllCriteriaMet(): boolean {
    return (
      this.lowercaseRegex.test(this.counterForm.controls['password'].value) &&
      this.uppercaseRegex.test(this.counterForm.controls['password'].value) &&
      this.numericRegex.test(this.counterForm.controls['password'].value) &&
      this.specialCharRegex.test(this.counterForm.controls['password'].value) &&
      this.lengthRegex.test(this.counterForm.controls['password'].value)
    );
  }
  checkPasswordCriteria() {
    if (!this.checkAllCriteriaMet()) {
      this.counterForm.controls['password'].setErrors({ criteriaNotMet: true });
    } else {
      this.counterForm.controls['password'].setErrors(null);
    }
  }

  protected getRegisteredMerchantList() {
    this.isLoadingMerchants = true;
    const merchantQueryModel = new IMerchantRegisteredFilter(0, -1);
    this.merchantService.merchantRegQuery(merchantQueryModel).subscribe({
      next: (res: any) => {
        this.merchantList = res.data.data.map((merchant: any) => ({
          ...merchant,
          fullNameWithPhone: `${merchant.phoneNumber} (${merchant.fullName})`,
        }));
        this.isLoadingMerchants = false;
      },
      error: (err: any) => {
        console.log(err);
        this.isLoadingMerchants = false;
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  create() {
    this.displayData = JSON.stringify(this.counterForm?.value);
    this.remarksDetails = 'New Counter is created.';
    this.counterService
      .createCounter(
        this.counterForm?.value,
        this.displayData,
        this.remarksDetails
      )
      .subscribe({
        next: (res: any) => {
          console.log(res);
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          this.initializeForm();
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  update() {
    const formData = new ICounterForm();
    console.log('Checkkkkk', formData);

    formData.merchantIdentity =
      this.counterForm?.value.merchantIdentity ||
      this.counterDetails?.merchantIdentity;
    formData.userName =
      this.counterForm?.get('userName')?.value || this.counterDetails?.userName;
    // formData.password = this.counterForm?.get('password')?.value || this.counterDetails?.password;
    formData.email =
      this.counterForm?.get('email')?.value || this.counterDetails?.email;
    formData.mobileNo =
      this.counterForm?.get('mobileNo')?.value || this.counterDetails?.mobileNo;
    formData.smsReceiverType =
      this.counterForm?.get('smsReceiverType')?.value ||
      this.counterDetails?.smsReceiverType;
    formData.counterName =
      this.counterForm?.get('counterName')?.value ||
      this.counterDetails?.counterName;
    // formData.isActive = this.counterForm?.get('isActive')?.value ;

    console.log('Check1', this.counterDetails);
    console.log('Check', formData);
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    if (this.remarksDetails?.startsWith('F')) {
      this.counterService
        .update(formData, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin/counter-management']);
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
}
