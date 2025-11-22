import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerService } from '../../customer.service';

@Component({
    selector: 'app-customer-pin-reset-step-one',
    templateUrl: './customer-pin-reset-step-one.component.html',
    styleUrls: ['./customer-pin-reset-step-one.component.scss'],
    standalone: false
})
export class CustomerPinResetStepOneComponent {
  userIdentity: any;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private customerService: CustomerService
  ) {}

  ngOnInit(): void {
    this.userIdentity =
      this.activatedRoute.snapshot.parent?.params['userIdentity'];
    console.log(this.userIdentity);
  }

  sendOtp() {
    this.customerService.sendOtp(this.userIdentity).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(
          res.body.responseMessage,
          res.body.responseCode
        );
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          const stepOne = res.body.data;
          console.log(stepOne);
          this.router.navigate(
            ['/admin/customers', this.userIdentity, 'reset-pin', 'step-2'],
            {
              queryParams: {
                sessionId: stepOne.tokenSessionId,
                level: stepOne.customerLevel,
              },
            }
          );
        }
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.resMessage,
          err.error.responseCode
        );
      },
    });
  }
}
