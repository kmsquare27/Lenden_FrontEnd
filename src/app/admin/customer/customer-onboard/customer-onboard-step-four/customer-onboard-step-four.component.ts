import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute, NavigationStart } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerService } from '../../customer.service';

@Component({
    selector: 'app-customer-onboard-step-four',
    templateUrl: './customer-onboard-step-four.component.html',
    styleUrls: ['./customer-onboard-step-four.component.scss'],
    standalone: false
})
export class CustomerOnboardStepFourComponent {
  confirmOnboardForm: FormGroup | any;
  phoneNo: any;
  sessionId: string | any;
  porichoyRequestId: any;
  onboardEkycNidData: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private customerService: CustomerService,
  ) {
    
  }
  
  ngOnInit(): void {    
    this.activatedRoute.queryParams.subscribe(queryParams => {
      this.phoneNo = queryParams['phoneNo'];
      this.sessionId = queryParams['sessionId'];
      this.porichoyRequestId = queryParams['porichoyRequestId'];
      this.onboardEkycNidData = JSON.parse(localStorage.getItem('onboardEkycNidData') as any);
      
      this.confirmOnboardForm = this.fb.group({
        phoneNo: [this.phoneNo || '', Validators.required],
        sessionId: [this.sessionId || '', Validators.required],
        porichoyRequestId: [this.porichoyRequestId || '', Validators.required],
        tfaTypeCode: ['10', Validators.required],
      })
    });
  }

  confirmOnboard(): void {
    console.log(this.confirmOnboardForm.value);
    this.customerService.onboardConfirm(this.confirmOnboardForm.value)
      .subscribe({
        next: (res: any) => {
          this.router.navigate(['/admin/customers']);
          localStorage.removeItem('onboardEkycNidData');
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      });
  }

  previousState() {
    window.history.back();
  }
}
