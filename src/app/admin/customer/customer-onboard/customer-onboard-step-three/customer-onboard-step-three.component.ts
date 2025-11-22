import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CustomerService } from '../../customer.service';
import { FileService } from 'src/app/core/services/file.service';

@Component({
    selector: 'app-customer-onboard-step-three',
    templateUrl: './customer-onboard-step-three.component.html',
    styleUrls: ['./customer-onboard-step-three.component.scss'],
    standalone: false
})
export class CustomerOnboardStepThreeComponent {
  verifyEkycForm: FormGroup | any;
  phoneNo: any;
  sessionId: string | any;
  nidFrontImage: any;
  nidBackImage: any;
  porichoyRequestId: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private customerService: CustomerService,
    private fileService: FileService,
  ) {
    console.log(this.router.getCurrentNavigation());
  }

  ngOnInit(): void {
    this.activatedRoute.queryParams.subscribe(queryParams => {
      this.phoneNo = queryParams['phoneNo'];
      this.sessionId = queryParams['sessionId'];

      this.verifyEkycForm = this.fb.group({
        phoneNo: [this.phoneNo || null, Validators.required],
        sessionId: [this.sessionId || '', Validators.required],
        tfaTypeCode: ['10', Validators.required],
        nid: ['', Validators.required],
        dob: ['', Validators.required],
        nidFrontImage: ['', Validators.required],
        nidBackImage: ['', Validators.required],
      })
    });
  }

  onFileSourceChange(event: any, formImgKey: any, imgProp: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      imgProp = file;
      const formData = new FormData();
      formData.append("file", imgProp);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.verifyEkycForm?.patchValue({
            [formImgKey]: res.body.data || ''
          });
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
    } else {
      this.verifyEkycForm?.patchValue({
        [formImgKey]: ''
      });
    }
  }


  verifyEkyc(): void {
    console.log(this.verifyEkycForm.value);
    this.customerService.onboardVerifyeKYC(this.verifyEkycForm.value)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode !== ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          } else {
            localStorage.setItem('onboardEkycNidData', JSON.stringify(res.body.data.nidResponse));
            this.porichoyRequestId = res.body.data.nidResponse.porichoyRequestId;
            this.router.navigate(
              ['/admin/customers', 'onboard', 'step-4',],
              { 
                queryParams: { sessionId: this.sessionId, phoneNo: this.phoneNo, porichoyRequestId: this.porichoyRequestId },
              },
            );
          }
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
