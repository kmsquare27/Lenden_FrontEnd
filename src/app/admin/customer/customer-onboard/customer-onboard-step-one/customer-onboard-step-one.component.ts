import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerService } from '../../customer.service';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Validators } from 'ngx-editor';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';

@Component({
    selector: 'app-customer-onboard-step-one',
    templateUrl: './customer-onboard-step-one.component.html',
    styleUrls: ['./customer-onboard-step-one.component.scss'],
    standalone: false
})
export class CustomerOnboardStepOneComponent {

  sendOtpForm: FormGroup | any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private customerService: CustomerService
  ) { console.log(this.router.getCurrentNavigation()); }

  ngOnInit(): void {
    this.sendOtpForm = this.fb.group({
      featureCode: ['103'],
      phoneNo: ['', [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace]],
    })
  }

  sendOtp() {
    if (this.sendOtpForm.valid) {
      this.customerService.onboardSendOTP(this.sendOtpForm.value)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              const stepOne = res.body.data;
              this.router.navigate(['/admin/customers', 'onboard',  'step-2'], { queryParams: { sessionId: stepOne.tokenSessionId, phoneNo: this.sendOtpForm.get('phoneNo').value } });
            }
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          }
        })
    }
  }
}
