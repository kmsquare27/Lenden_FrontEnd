import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CustomerService } from 'src/app/admin/customer/customer.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerCareManagmentService } from '../../customer-care-managment.service';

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
    private customerService: CustomerService,
    private customerCareService: CustomerCareManagmentService,
  ) { }

  ngOnInit(): void {
    this.userIdentity = this.activatedRoute.snapshot.parent?.params['userIdentity'];
    this.sessionId = this.activatedRoute.snapshot.parent?.queryParams['sessionId'];
    this.customerLevel = this.activatedRoute.snapshot.parent?.queryParams['level'];
    this.getCustomerData()
  }

  getCustomerData() {
    this.customerCareService.customerInfoForPinReset(this.userIdentity)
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
      // customerLevel: this.customerLevel,
      // tokenSessionId: this.sessionId,
      userIdentity: this.userIdentity,
      accountCreationDate: this.customerData.accountCreationDate
    }
    this.customerCareService.generateTempPassword(payload)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode == ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          }
          this.router.navigate(['admin/customer-care/customer/resetpin']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.resMessage, err.error.responseCode);
        }
      })

  }
}
