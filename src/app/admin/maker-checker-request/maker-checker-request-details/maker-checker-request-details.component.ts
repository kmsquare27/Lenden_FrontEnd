import { Location } from '@angular/common';
import { Component, OnInit, Optional } from '@angular/core';
import { Router } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ConfirmationDialogService } from 'src/app/shared/services/confirmation-dialog.service';

@Component({
  selector: 'app-maker-checker-request-details',
  templateUrl: './maker-checker-request-details.component.html',
  styleUrls: ['./maker-checker-request-details.component.scss'],
  standalone: false,
})
export class MakerCheckerRequestDetailsComponent implements OnInit {
  requestDetails: any;
  payload: any;
  dataKeys: any;
  isRawData = false;
  remarks: any = '';
  monthend_process = false;
  isMerchantChargeConfig = false;

  hideButtons: boolean = false;
  isRouteNavigation: boolean = false;

  constructor(
    @Optional() public dialogRef: DynamicDialogRef,
    @Optional() public dialogConfig: DynamicDialogConfig,
    public router: Router,
    private location: Location,
    private alertService: AlertService,
    private confirmationService: ConfirmationDialogService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit() {
    // First check history.state for route navigation data
    const state = history.state as { details: any };
    if (state?.details) {
      this.requestDetails = state.details;
      this.isRouteNavigation = true;
    }

    // If not from router state, try to get from dialog config (backwards compatibility)
    if (!this.requestDetails && this.dialogConfig?.data) {
      this.requestDetails = this.dialogConfig.data;
    }

    // Redirect back if no details data available
    if (!this.requestDetails) {
      this.router.navigate(['/admin/requests/pending']);
      return;
    }

    // Parse the displayData which contains our payload
    // this.payload = JSON.parse(this.requestDetails?.displayData);

    try {
      this.payload = JSON.parse(this.requestDetails?.displayData);
    } catch {
      this.payload = this.requestDetails?.displayData; // Fallback to raw text
    }

    // Check if this is merchant charge configuration data
    this.isMerchantChargeConfig = this.isMerchantChargeConfigData(this.payload);

    // Check if we have the new role permission structure
    if (this.payload && this.payload.menuPermissions) {
      this.dataKeys = Object.keys(this.payload);
    }
    // Old structure handling
    else if (this.payload && Array.isArray(this.payload)) {
      for (const item of this.payload) {
        if (item.menuResponses && Array.isArray(item.menuResponses)) {
          this.payload = this.flattenArray(this.payload);
        }
      }
      this.dataKeys = Object.keys(this.payload);
    }

    if (this.dialogConfig.data?.fromShowDetails) {
      this.hideButtons = true;
    }

    if (this.payload[0]?.name && this.payload[0]?.amount && this.payload[0]?.type) {
      this.monthend_process = true;
    }
  }

  toggleView() {
    this.isRawData = !this.isRawData;
  }

  isArray(data: any): boolean {
    return Array.isArray(data);
  }

  isObject(data: any): boolean {
    return typeof data === 'object' && !Array.isArray(data);
  }
  getObjectKeys(obj: any): string[] {
    return Object.keys(obj);
  }
  isArrayOfObjects(data: any[]): boolean {
    return data.length > 0 && typeof data[0] === 'object' && !Array.isArray(data[0]);
  }

  booleanToString(value: any): string | undefined {
    if (typeof value === 'boolean') {
      return value.toString();
    }
    return value;
  }
  // isPermissionData(data: any): boolean {
  //   return (
  //     Array.isArray(data) &&
  //     data.length > 0 &&
  //     data.every(
  //       (item) =>
  //         'menuName' in item &&
  //         'subMenuName' in item &&
  //         'browsePermission' in item
  //     )
  //   );
  // }
  isPermissionData(data: any): boolean {
    // Check for both old and new permission data structures
    if (Array.isArray(data)) {
      return (
        data.length > 0 &&
        data.every((item) => 'menuName' in item && 'subMenuName' in item && 'browsePermission' in item)
      );
    } else if (data && typeof data === 'object') {
      return (
        data.menuPermissions &&
        Array.isArray(data.menuPermissions) &&
        data.menuPermissions.length > 0 &&
        data.menuPermissions.every((item: any) => 'menuName' in item && 'browsePermission' in item)
      );
    }
    return false;
  }

  flattenArray(data: any[]): any[] {
    return data.reduce((acc, item) => {
      if (item.menuResponses && item.menuResponses.length > 0) {
        acc.push(...this.flattenArray(item.menuResponses));
        delete item.menuResponses;
      }
      acc.push(item);
      return acc;
    }, []);
  }

  updateStatus(id: any, status: any) {
    const remarks = this.remarks;
    this.confirmationService.confirm({
      message: `Are you sure that you want to ${status === 1 ? 'Approve' : 'Reject'}?`,
      header: 'Update Status',
      acceptButtonProps: {
        label: `Yes, ${status === 1 ? 'Approve' : 'Reject'}`,
        icon: status === 1 ? 'pi pi-check' : 'pi pi-times',
      },
      accept: () => {
        this.updateRequestStatus(id, status, remarks);
      },
    });
  }

  private updateRequestStatus(id: any, status: any, remarks: any) {
    this.tempRequestService.checkRequest(id, status, remarks).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
        if (this.isRouteNavigation) {
          this.router.navigate(['/admin/requests/pending']);
        } else if (this.dialogRef) {
          this.dialogRef.close();
        }
      },
    });
  }

  goBack(): void {
    if (this.isRouteNavigation) {
      this.location.back();
    } else if (this.dialogRef) {
      this.dialogRef.close();
    }
  }

  isNewRoleStructure(): boolean {
    return (
      this.payload && typeof this.payload === 'object' && !Array.isArray(this.payload) && this.payload.menuPermissions
    );
  }

  // Helper method to check if payload is old role structure
  isOldRoleStructure(): boolean {
    return Array.isArray(this.payload) && this.payload.length > 0 && 'menuName' in this.payload[0];
  }

  // Check if any permission item has subMenuName
  hasSubMenuName(): boolean {
    if (this.isNewRoleStructure()) {
      return this.payload.menuPermissions.some((item: any) => item.subMenuName);
    } else if (this.isOldRoleStructure()) {
      return this.payload.some((item: any) => item.subMenuName);
    }
    return false;
  }

  // Add new method to check if payload is merchant charge configuration
  isMerchantChargeConfigData(data: any): boolean {
    return (
      data &&
      typeof data === 'object' &&
      'transactionFeatureCode' in data &&
      'configurationType' in data &&
      'configurationIdentity' in data &&
      'chargeSlabAddRequestList' in data &&
      'chargeSlabUpdateRequestList' in data &&
      'chargeSlabDeleteList' in data
    );
  }

  // Add helper method to format charge slab data
  formatChargeSlabData(data: any): any {
    return {
      minAmount: data.minAmount,
      maxAmount: data.maxAmount,
      fixedCharge: data.fixedChargeValue,
      percentageCharge: data.percentageCharge,
      chargeSelector: data.chargeSelector,
    };
  }

  isTransactionAmountChargeSlab(): boolean {
    return (
      this.requestDetails?.featureCode === 'ADD_TRANSACTION_AMOUNT_CHARGE_SLAB' ||
      this.requestDetails?.featureCode === 'EDIT_TRANSACTION_AMOUNT_CHARGE_SLAB'
    );
  }

  // TrackBy functions for ngFor loops
  trackByKey(index: number, item: any): any {
    return item.key;
  }

  trackByIndex(index: number): number {
    return index;
  }
}
