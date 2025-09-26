import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerService } from '../customer.service';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { MOBILE_NUM_REGEX } from 'src/app/shared/common/common.constant';

@Component({
    selector: 'app-customer-form',
    templateUrl: './customer-form.component.html',
    styleUrls: ['./customer-form.component.scss'],
    standalone: false
})
export class CustomerFormComponent {
  customerForm: FormGroup | any;

  constructor(
    private fb: FormBuilder,
    private alertService: AlertService,
    private customerService: CustomerService
  ) {}

  ngOnInit(): void {
    this.customerForm = this.fb.group({
      phoneNo: ['', [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace, Validators.pattern(MOBILE_NUM_REGEX)]]
    });
  }

  submit(): void {
    let remarkesDetails = "New data has been created";
    let displayData = JSON.stringify(this.customerForm?.value);
    if (this.customerForm.valid) {
      this.customerService.create(this.customerForm.value, displayData, remarkesDetails).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    }
  }
}
