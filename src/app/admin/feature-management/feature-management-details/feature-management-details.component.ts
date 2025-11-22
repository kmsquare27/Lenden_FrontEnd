import { Component, OnInit, Input } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { FeatureManagementService } from '../feature-management.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Component({
    selector: 'app-feature-management-details',
    templateUrl: './feature-management-details.component.html',
    styleUrls: ['./feature-management-details.component.scss'],
    standalone: false
})
export class FeatureManagementDetailsComponent implements OnInit {
  @Input() menu: any;
  featureList: any;
  featureCode: any;
  featureName: any;
  isActive: any;
  featureIsActive: any;
  remarks: string | null = null;
  inputRemarks: string | null = null;
  featureRemarks: string | null = null;
  showCancelSaveButtons: boolean[] = new Array(500).fill(false);
  showCancelSaveButtonsFeature: boolean = false;
  initialButtonsInactive: boolean = false;
  initialMenuRemarks: boolean = true;
  // initialSubRemarks: boolean = true;
  initialSubRemarks: boolean[] = new Array(500).fill(true);
  showRemarksFeature: any;
  remarksDetails: any;

  menuCode: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private commonService: CommonService,
    private alertService: AlertService,
    private featureManagementService: FeatureManagementService,
    private confirmationService: ConfirmationService,
    private messageService: MessageService,
    private tempRequestService: TempRequestService,
    public dialogRef: DynamicDialogRef,
    public dialogConfig: DynamicDialogConfig
  ) {}

  ngOnInit(): void {
    this.menuCode = this.dialogConfig.data.menu.menuCode;
    this.getAllFeatureList(this.menuCode);
  }

  getAllFeatureList(menuCode: string) {
    this.featureManagementService.getMenuFeatureList(this.menuCode).subscribe({
      next: (res: any) => {
        this.menu = res.body.data;
        this.isActive = res.body.data.isActive;
        if (this.menu.isActive) {
          this.showRemarksFeature = false;
        } else {
          this.showRemarksFeature = true;
        }

        this.featureList = res.body.data.featureList;
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  onStatusChange(status: any): void {
    if (status) {
      this.menu.isActive = status;
      this.showCancelSaveButtonsFeature = true;
      this.showRemarksFeature = false;
    } else {
      this.menu.isActive = status;
      this.showCancelSaveButtonsFeature = false;
      this.initialButtonsInactive = true;
      this.showRemarksFeature = true;
      this.initialMenuRemarks = false;
    }
  }

  onFeatureStatusChange(feature: any, isActive: boolean, index: any) {
    if (isActive) {
      this.showCancelSaveButtons[index] = true;
    }
    feature.isActive = isActive;
    this.featureIsActive = feature.isActive;

    if (!isActive) {
      feature.inactiveFieldVisible = true;
      this.showCancelSaveButtons[index] = false;
      this.initialSubRemarks[index] = false;
    }
    this.featureCode = feature.featureCode;
    this.featureName = feature.featureName;
    this.inputRemarks = feature.remarks;
  }

  saveFeature() {
    let payload = {
      menuCode: this.menuCode,
      isActive: this.menu.isActive,
      remarks: this.menu.remarks,
      featureList: null,
    };
    let displayData = JSON.stringify(payload);
    let remarksDetailsMenu = `${
      this.dialogConfig.data.menu.menuName
    } feature's status changed to ${payload.isActive ? 'Active' : 'Inactive'} `;

    this.featureManagementService
      .updateStatus(payload, displayData, remarksDetailsMenu)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode !== 'S100000') {
            this.cancelMenu();
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              'Success!'
            );
          } else {
            this.showRemarksFeature = !this.showRemarksFeature;
            this.showCancelSaveButtonsFeature = false;
            this.isActive = !this.isActive;
            this.alertService.showSuccessMessage(
              res.body.responseMessage,
              'Success!'
            );
          }

          this.getAllFeatureList(this.menuCode);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }
  saveActive(index?: any) {
    let payload1 = {
      menuCode: this.menuCode,
      isActive: this.menu?.isActive,
      remarks: this.menu.remarks,
      featureList: [
        {
          featureCode: this.menu.featureList[index].featureCode,
          isActive:
            this.featureIsActive || this.menu.featureList[index].isActive,
          remarks: this.menu.featureList[index].remarks,
        },
      ],
    };

    let displayData = JSON.stringify(payload1);
    this.remarksDetails = `${this.dialogConfig.data.menu.menuName} feature's ${
      this.featureName
    } status changed to ${
      payload1.featureList[0].isActive ? 'Active' : 'Inactive'
    } `;

    this.featureManagementService
      .updateStatus(payload1, displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          if (res.body.responseCode !== 'S100000') {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              'Success!'
            );
          } else {
            this.alertService.showSuccessMessage(
              res.body.responseMessage,
              'Success!'
            );
          }

          this.getAllFeatureList(this.menuCode);
          this.showCancelSaveButtons[index] = false;
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  cancel(index: number) {
    this.getAllFeatureList(this.menuCode);
    this.showCancelSaveButtons[index] = false;
    this.initialSubRemarks[index] = true;
  }

  cancelMenu() {
    this.getAllFeatureList(this.menuCode);
    this.showRemarksFeature = false;
    this.showCancelSaveButtonsFeature = false;
    this.initialButtonsInactive = false;
    this.isActive = !this.isActive;
    this.initialMenuRemarks = true;
  }
}
