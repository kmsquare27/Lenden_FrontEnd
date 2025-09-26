import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantService } from '../../merchant.service';
import { IMerchantRequest } from '../merchant-request.model';

@Component({
    selector: 'app-merchant-request-status-form',
    templateUrl: './merchant-request-status-form.component.html',
    styleUrls: ['./merchant-request-status-form.component.scss'],
    standalone: false
})
export class MerchantRequestStatusFormComponent {
  statusForm: FormGroup | any;
  merchantReqDetails: IMerchantRequest | any = null;

  checkerMakerStatusList = [
    { value: 0, name: 'Reinitiate' },
    { value: 1, name: 'Initiate' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  currentStatusList = [
    { name: 'Approve', value: 1 },
    { name: 'Reject', value: 0 },
  ];
  currentImgPath: string = '';
  currentImgLabel: string = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    protected activatedRoute: ActivatedRoute,
    protected alertService: AlertService,
    protected merchantService: MerchantService
  ) {}

  ngOnInit(): void {
    this.getMerchantReqDetails();
    this.statusForm = this.fb.group({
      status: ['', Validators.required],
      remarks: ['', Validators.required],
      userIdentity: ['', Validators.required],
      documentRequests: [[]],
    });
  }

  getCheckerMakerStatus(value: any) {
    return this.currentStatusList.find((el) => el.value === value)?.name;
  }

  getMerchantReqDetails() {
    const userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.findMerchantRequest(userIdentity).subscribe({
      next: (res: any) => {
        this.merchantReqDetails = res.body.data;
        this.statusForm.patchValue({ userIdentity });
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  submit() {
    if (this.merchantReqDetails.checkerMakerStatus === 1) {
      this.statusForm.patchValue({
        documentRequest: this.merchantReqDetails.documents || [],
      });
      if (this.statusForm.valid) {
        this.merchantService
          .makeMerchantRequestStatus(this.statusForm.value)
          .subscribe({
            next: (res: any) => {
              this.router.navigate(['/admin/merchant/requests']);
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
            },
            error: (err) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      }
    } else {
      if (this.statusForm.valid) {
        this.merchantService
          .checkMerchantRequestStatus(this.statusForm.value)
          .subscribe({
            next: (res: any) => {
              this.router.navigate(['/admin/merchant/requests']);
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
            },
            error: (err) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      }
    }
  }
}
