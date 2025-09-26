import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerService } from '../../customer.service';

@Component({
    selector: 'app-customer-onboard-step-two',
    templateUrl: './customer-onboard-step-two.component.html',
    styleUrls: ['./customer-onboard-step-two.component.scss'],
    standalone: false
})
export class CustomerOnboardStepTwoComponent {
  verifyOtpForm: FormGroup | any;
  phoneNo: any;
  sessionId: string | any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private customerService: CustomerService
  ) {
    console.log(this.router.getCurrentNavigation());
  }
  
  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(queryParams => {
      console.log(queryParams);
      this.phoneNo = queryParams['phoneNo'];
      this.sessionId = queryParams['sessionId'];
      
      this.verifyOtpForm = this.fb.group({
        passcode: ['', Validators.required],
        phoneNo: [this.phoneNo, Validators.required],
        sessionId: [this.sessionId, Validators.required],
      });
    });    
  }

  verifyOtp(): void {
    console.log(this.verifyOtpForm.value);
    this.customerService.onboardVerifyOTP(this.verifyOtpForm.value)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          } else {
            this.router.navigate(['/admin/customers', 'onboard',  'step-3'], { queryParams: { sessionId: this.sessionId, phoneNo: this.phoneNo } });
          }
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    if (this.verifyOtpForm.valid) {
    }
  }

  previousState() {
    window.history.back();
  }
}
