import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerService } from '../../customer.service';

@Component({
    selector: 'app-customer-pin-reset-step-three',
    templateUrl: './customer-pin-reset-step-three.component.html',
    styleUrls: ['./customer-pin-reset-step-three.component.scss'],
    standalone: false
})
export class CustomerPinResetStepThreeComponent {
  userIdentity: any;
  sessionId: string | any;
  customerLevel: string | any;
  customerData: any;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private customerService: CustomerService
  ) { }

  ngOnInit(): void {
    this.userIdentity = this.activatedRoute.snapshot.parent?.params['userIdentity'];
    this.sessionId = this.activatedRoute.snapshot.parent?.queryParams['sessionId'];
    this.customerLevel = this.activatedRoute.snapshot.parent?.queryParams['level'];
    this.getCustomerData()
  }

  getCustomerData() {
    this.customerService.customerInfoForPinReset(this.userIdentity, this.sessionId)
        .subscribe({
          next: (res: any) => {
            if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {

              this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            }
            this.customerData = res.body.data;
            const modifiedDOB = res.body.data.dateOfBirth.split(' ');
            this.customerData.dateOfBirth = modifiedDOB[0];
          },
          error: (err) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          }
        })
  }

  generateTempPassword(): void {
    const payload = {
      customerLevel: this.customerLevel,
      tokenSessionId: this.sessionId,
      userIdentity: this.userIdentity,
      accountCreationDate: this.customerData.accountCreationDate
    }
    this.customerService.generateTempPassword(payload)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin/customers']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.resMessage, err.error.responseCode);
        }
      })

  }
}
