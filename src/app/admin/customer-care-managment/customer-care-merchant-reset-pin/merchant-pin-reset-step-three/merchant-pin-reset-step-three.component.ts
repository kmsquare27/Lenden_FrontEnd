import { Component } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerCareManagmentService } from '../../customer-care-managment.service';

@Component({
    selector: 'app-merchant-pin-reset-step-three',
    templateUrl: './merchant-pin-reset-step-three.component.html',
    styleUrls: ['./merchant-pin-reset-step-three.component.scss'],
    standalone: false
})
export class MerchantPinResetStepThreeComponent {
  userIdentity: any;
  // sessionId: string | any;
  customerLevel: string | any;
  customerData: any;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private customerCareService: CustomerCareManagmentService
  ) { }

  ngOnInit(): void {
    this.userIdentity = this.activatedRoute.snapshot.parent?.params['userIdentity'];
    // this.sessionId = this.activatedRoute.snapshot.parent?.queryParams['sessionId'];
  }

  generateTempPassword(): void {
    const payload = {
      // sessionId: this.sessionId,
      userIdentity: this.userIdentity,
    }
    this.customerCareService.generateTempPasswordForMerchant(payload)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode == ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
          // this.router.navigate(['/admin/merchant/registered', this.userIdentity]);
          this.router.navigate(['/admin/customer-care/merchant/resetpin']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.resMessage, err.error.responseCode);
        }
      })

  }
}
