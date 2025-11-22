import { Component, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from '../../../../shared/services/alert.service';
import { CustomerGroupService } from '../../../customer-group/customer-group.service';
import { TempRequestService } from '../../../../core/services/temp-request.service';

@Component({
    selector: 'app-merchant-bangla-qr-code-form',
    templateUrl: './merchant-bangla-qr-code-form.component.html',
    styleUrls: ['./merchant-bangla-qr-code-form.component.scss'],
    standalone: false
})
export class MerchantBanglaQrCodeFormComponent {
  groupForm: FormGroup | any;
  groupDetails: any;
  isSaving = false;
  isEditMode = false;
  featureList: any;
  groupCode: any;
  previousData: any;
  updatedData: any;
  remarksDetails: any;
  displayData: any;

  screenSize = window.innerWidth;
  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.screenSize = window.innerWidth;
  }

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private customerGroupService: CustomerGroupService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.groupCode = this.activatedRoute.snapshot.params['groupCode'] || null;
    if (this.groupCode !== null) {
      this.isEditMode = true;
      this.getDetails(this.groupCode);
    }
    this.init();
  }

  init() {
    this.groupForm = this.fb.group({
      groupCode: [''],
      groupName: ['', Validators.required],
    });
  }

  getGroupFeatureList(groupCode: any) {
    this.customerGroupService.groupFeatures(groupCode).subscribe({
      next: (res: any) => {
        this.featureList = res.body.data.feature;

        const myQrIndex = this.featureList.findIndex(
          (feature: any) => feature.featureName === 'My QR'
        );
        if (myQrIndex !== -1) {
          this.featureList.splice(myQrIndex, 1);
        }

        this.previousData = {
          groupName: this.groupDetails.groupName,
          feature: this.featureList.map((feature: any) => ({
            featureName: feature.featureName,
            activeStatus: feature.activeStatus ? true : false,
          })),
        };
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getDetails(groupCode: any): void {
    this.customerGroupService.find(groupCode).subscribe({
      next: (res: any) => {
        this.groupDetails = res.body.data;

        this.updateForm(this.groupDetails);
        this.getGroupFeatureList(this.groupCode);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  updateForm(groupDetails: any) {
    this.groupForm.patchValue(groupDetails);
  }

  updateFeatures() {
    let haveChangesBefore = false;

    const myQrIndex = this.featureList.findIndex(
      (feature: any) => feature.featureName === 'My QR'
    );
    if (myQrIndex !== -1) {
      this.featureList.splice(myQrIndex, 1);
    }

    const payload = {
      groupCode: this.groupCode,
      feature: [...this.featureList],
    };
    this.updatedData = {
      groupName: this.groupDetails.groupName,
      feature: this.featureList.map((feature: any) => ({
        featureName: feature.featureName,
        activeStatus: feature.isActive,
      })),
    };
    // compareChangesInArray (fieldName: any, keyField: any, previousDataArray: any, updatedDataArray: any, haveChangesBefore: boolean)
    this.remarksDetails = this.tempRequestService.compareChangesInArray(
      'Features',
      'featureName',
      this.previousData.feature,
      this.updatedData.feature,
      haveChangesBefore
    );
    this.displayData = JSON.stringify(this.updatedData);

    if (this.remarksDetails.startsWith('F')) {
      this.customerGroupService
        .updateGroupFeatures(payload, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }

  submit() {
    if (this.isEditMode) {
      this.updatedData = {
        groupName: this.groupForm.value.groupName,
      };

      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      this.displayData = JSON.stringify(this.updatedData);

      if (this.remarksDetails.startsWith('F')) {
        this.customerGroupService
          .update(this.groupForm?.value, this.displayData, this.remarksDetails)
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.router.navigate(['/admin', 'customer-group']);
            },
            error: (err: any) => {
              this.alertService.showCommonAlertMessage(
                err.error.responseMessage,
                err.error.responseCode
              );
            },
          });
      } else {
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
      }
    } else {
      this.remarksDetails = 'New data has been created';
      this.displayData = {
        groupName: this.groupForm?.value.groupName,
      };
      this.displayData = JSON.stringify(this.displayData);
      this.customerGroupService
        .create(this.groupForm?.value, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin', 'customer-group']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
    }
  }

  previousState(): void {
    window.history.back();
  }
}
