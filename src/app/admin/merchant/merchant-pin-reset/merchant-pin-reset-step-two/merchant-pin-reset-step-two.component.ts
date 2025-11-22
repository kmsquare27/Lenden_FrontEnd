import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantService } from '../../merchant.service';

@Component({
    selector: 'app-merchant-pin-reset-step-two',
    templateUrl: './merchant-pin-reset-step-two.component.html',
    styleUrls: ['./merchant-pin-reset-step-two.component.scss'],
    standalone: false
})
export class MerchantPinResetStepTwoComponent {
  verifyOtpForm: FormGroup | any;
  userIdentity: any;
  sessionId: string | any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private merchantService: MerchantService
  ) {
    
  }
  
  ngOnInit(): void {
    this.userIdentity = this.activatedRoute.snapshot.parent?.params['userIdentity'];
    this.sessionId = this.activatedRoute.snapshot.parent?.queryParams['sessionId'];
    
    this.verifyOtpForm = this.fb.group({
      passcode: [null, Validators.required],
      phoneNo: [this.userIdentity || null, Validators.required],
      sessionId: [this.sessionId || '', Validators.required],
    })
   
  }

  verifyOtp(): void {
    console.log(this.verifyOtpForm.value);
    if (this.verifyOtpForm.valid) {
      this.merchantService.verifyOtp(this.verifyOtpForm.value)
        .subscribe({
          next: (res: any) => {
            if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            } else {
              this.router.navigate(['/admin/merchant/registered', this.userIdentity, 'reset-pin', 'step-3'], { queryParams: { sessionId: this.sessionId } });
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
