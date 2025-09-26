import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CustomerService } from 'src/app/admin/customer/customer.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
    selector: 'app-customer-pin-reset-step-two',
    templateUrl: './customer-pin-reset-step-two.component.html',
    styleUrls: ['./customer-pin-reset-step-two.component.scss'],
    standalone: false
})
export class CustomerPinResetStepTwoComponent {
  verifyOtpForm: FormGroup | any;
  userIdentity: any;
  sessionId: string | any;
  customerLevel: string | any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private customerService: CustomerService
  ) {

  }

  ngOnInit(): void {
    this.userIdentity = this.activatedRoute.snapshot.parent?.params['userIdentity'];
    this.sessionId = this.activatedRoute.snapshot.parent?.queryParams['sessionId'];
    this.customerLevel = this.activatedRoute.snapshot.parent?.queryParams['level'];

    this.verifyOtpForm = this.fb.group({
      passcode: [null, Validators.required],
      phoneNo: [this.userIdentity || null, Validators.required],
      sessionId: [this.sessionId || '', Validators.required],
    })

  }

  verifyOtp(): void {
    console.log(this.verifyOtpForm.value);
    if (this.verifyOtpForm.valid) {
      this.customerService.verifyOtp(this.verifyOtpForm.value)
        .subscribe({
          next: (res: any) => {
            if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            } else {
              this.router.navigate(['/admin/customer-care', this.userIdentity, 'reset-pin', 'step-3'], { queryParams: { sessionId: this.sessionId, level: this.customerLevel } });
            }
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(err.error.resMessage, err.error.responseCode);
          }
        })
    }
  }

  previousState() {
    window.history.back();
  }

}
