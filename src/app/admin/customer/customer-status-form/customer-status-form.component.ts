import { Component } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'primeng/api';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { ICustomer } from '../customer.model';
import { CustomerService } from '../customer.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';

@Component({
  selector: 'app-customer-status-form',
  templateUrl: './customer-status-form.component.html',
  styleUrls: ['./customer-status-form.component.scss'],
})
export class CustomerStatusFormComponent {
  statusForm: FormGroup | any;
  groupForm: FormGroup | any;
  unscrsForm: FormGroup | any;
  deviceBlacklistForm: FormGroup | any;
  walletLock: FormGroup | any;
  customerInfo: ICustomer | any = null;
  accountStatusOptions: any[] = [];
  userId: any;
  currentStatus: any;
  unscrsStatusList = [
    { value: false, name: 'No' },
    { value: true, name: 'Yes' },
  ];

  deviceBlacklistStatusList = [
    { value: false, name: 'No' },
    { value: true, name: 'Yes' },
  ];
  walletLockdrop = [
    { value: false, name: 'Blocked' },
    { value: true, name: 'Unblocked' },
  ];

  accountStatusList = [
    { value: 1, name: 'Active' },
    { value: 2, name: 'Password Need To Reset' },
    { value: 3, name: 'Account Restricted' },
    { value: 4, name: 'Account Temporary Blocked' },
    { value: 5, name: 'Account Closed' },
    { value: 6, name: 'Password Expired' },
    { value: 7, name: 'Basic Customer' },
    { value: 8, name: 'Unauthorized Customer' },
    { value: 9, name: 'Customer Pin Customer' },
    { value: 10, name: 'Unauthorized Customer Force Password Change' },
    { value: 11, name: 'Device Binding Needed' },
    { value: 12, name: 'Pending' },
  ];
  accountStatusDropdown = [
    { value: 1, name: 'Active' },
    { value: 5, name: 'Account Closed' },
    { value: 3, name: 'Account Restricted' },
  ];

  ekycStatusList = [
    { value: 1, name: 'Basic' },
    { value: 2, name: 'Intermediate' },
    { value: 3, name: 'Graduate' },
  ];

  groupList: any = [];
  previousData: any;
  updatedData: any;
  remarksDetails: any;
  displayData: any;
  isUnscrsDropdownDisabled: boolean = false;
  isDeviceBlacklistFormDisabled: boolean = false;
  isDeviceBinded: boolean = false;

  constructor(
    private fb: FormBuilder,
    protected activatedRoute: ActivatedRoute,
    protected alertService: AlertService,
    protected chargeService: ChargeService,
    protected customerService: CustomerService,
    protected tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    this.statusForm = this.fb.group({
      userIdentity: [''],
      customerStatus: ['', Validators.required],
      ekycStatus: ['', Validators.required],
    });
    this.groupForm = this.fb.group({
      userIdentity: [''],
      id: ['', Validators.required],
      groupId: ['', Validators.required],
    });
    this.unscrsForm = this.fb.group({
      isUnscrStatusYes: [''],
    });
    this.deviceBlacklistForm = this.fb.group({
      isBlacklisted: [''],
    });
    this.walletLock = this.fb.group({ isWalletLock: [''] });
    this.getGroupList();
    this.fetchAccountStatusOptions();
  }

  fetchAccountStatusOptions() {
    this.currentStatus = this.activatedRoute.snapshot.params['status'];
    // console.log(`fjkdsjg: ${this.currentStatus}`);
    this.customerService.getAccountStatusOptions().subscribe(
      (data: any[]) => {
        const currentAccountStatus = this.customerInfo?.accountStatus;
        // console.log(data[0].code);
        // this.accountStatusOptions = data.filter(option => option.code != this.currentStatus);
        this.accountStatusOptions = data;
        // console.log(this.accountStatusOptions);
      },
      (error: any) => {
        console.error('Error fetching account status options:', error);
      }
    );
  }

  getAccountStatus(value: any) {
    return this.accountStatusList.find((el) => el.value === value)?.name;
  }

  getEkycStatus(value: any) {
    return this.ekycStatusList.find((el) => el.value === value)?.name;
  }

  getGroupName(groupCode: any) {
    return this.groupList.find((el: any) => el.groupCode === groupCode)
      ?.groupName;
  }

  getGroupList() {
    this.chargeService.getGroupListDrowpDown().subscribe({
      next: (res: any) => {
        this.groupList = res.data;
        this.getCustomerInfo();
      },
      error: (err: any) => console.error(err),
    });
  }
  getCustomerInfo() {
    const id = this.activatedRoute.snapshot.params['id'];
    this.customerService.find(id).subscribe({
      next: (customerInfo: any) => {
        this.customerInfo = customerInfo.data;

        this.statusForm.patchValue({
          userIdentity: this.customerInfo?.userIdentity,
          customerStatus: this.customerInfo.accountStatus,
          ekycStatus: this.customerInfo.ekycStatus,
        });

        this.previousData = {
          userIdentity: this.customerInfo?.userIdentity,
          customerStatus: this.getAccountStatus(
            this.customerInfo.accountStatus
          ),
          ekycStatus: this.getEkycStatus(this.customerInfo.ekycStatus),
          groupName: this.getGroupName(this.customerInfo.groupId),
        };

        // const isGroupExist = this.groupList.find((group: any) => group.groupCode == this.customerInfo.groupId);
        // const groupId = !isGroupExist ? this.customerInfo.groupId : null;
        const groupId = this.customerInfo.groupId || null;
        this.groupForm.patchValue({ id, groupId });
        this.unscrsForm.patchValue({
          isUnscrStatusYes: this.customerInfo.isUnscrStatusYes,
        });
        this.isUnscrsDropdownDisabled =
          this.customerInfo.isUnscrStatusYes == true;

        if (this.customerInfo.deviceDetails != null) {
          this.isDeviceBinded = true;
          this.deviceBlacklistForm.patchValue({
            isBlacklisted: false,
          });
        }
      },

      error: (err) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
    if (this.customerInfo.accountStatus === 4) {
      this.walletLock.patchValue({
        isWalletLock: this.customerInfo.isWalletLock ?? true,
      });
    }
  }

  updateStatus() {
    this.updatedData = {
      userIdentity: this.customerInfo?.userIdentity,
      customerStatus: this.getAccountStatus(
        this.statusForm.value.customerStatus
      ),
      ekycStatus: this.getEkycStatus(this.statusForm.value.ekycStatus),
    };

    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );
    this.displayData = JSON.stringify(this.updatedData);
    if (this.remarksDetails.startsWith('F')) {
      const userId = this.customerInfo.userId;
      this.customerService.checkEligibilityAndUpdateStatus(userId).subscribe({
        next: (res: any) => {
          if (res.responseCode.startsWith('S')) {
            this.customerService
              .updateStatus(
                this.statusForm.value,
                userId,
                this.displayData,
                this.remarksDetails
              )
              .subscribe({
                next: (resp: any) => {
                  this.alertService.showCommonAlertMessage(
                    resp.body.responseMessage,
                    resp.body.responseCode
                  );
                },
                error: (err) => {
                  this.alertService.showCommonAlertMessage(
                    err.error.responseMessage,
                    err.error.responseCode
                  );
                },
              });
          } else {
            this.alertService.showCommonAlertMessage(res.responseMessage);
          }
        },
        error: (err) => {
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

  updateGroup() {
    this.updatedData = {
      userIdentity: this.customerInfo?.userIdentity,
      groupName: this.getGroupName(this.groupForm.value.groupId),
    };
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );
    this.displayData = JSON.stringify(this.updatedData);

    if (this.remarksDetails.startsWith('F')) {
      this.customerService
        .updateGroup(
          this.groupForm.value,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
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
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }

  updateUnscrsStatus(): void {
    const payload = {
      isYes: this.unscrsForm.value.isUnscrStatusYes,
    };

    this.customerService
      .updateUnscrsStatus(this.customerInfo?.userIdentity, payload)
      .subscribe({
        next: (res: any) => {
          console.log('Full Response:', res);
          this.alertService.showSuccessMessage(
            res?.body?.responseMessage,
            res?.body?.responseCode
          );
          console.log(res.responseMessage);
        },
        error: (err) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
          console.error(err.error.responseMessage);
        },
      });
  }

  updateDeviceBlacklistStatus() {
    const payload = {
      deviceUniqueId: this.customerInfo?.deviceDetails?.deviceUniqueId,
      isBlacklisted: this.deviceBlacklistForm.value.isBlacklisted,
    };

    this.customerService
      .updateDeviceBlacklistStatus(this.customerInfo?.userIdentity, payload)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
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

  updateWalletLockStatus() {
    const userIdentity = this.customerInfo.userIdentity;
    const isWalletLock = this.walletLock.value.isWalletLock;
    const fullName = this.customerInfo.fullName;
    const displayData = {
      userIdentity: userIdentity,
      fullName: fullName,
      isWalletLock: isWalletLock ? 'Unblocked' : 'Blocked',
    };
    const stringifiedDisplayData = JSON.stringify(displayData);

    this.customerService
      .updateWalletLockStatus(
        userIdentity,
        isWalletLock,
        stringifiedDisplayData
      )
      .subscribe({
        next: (res: any) => {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        },
        error: (err) => {
          this.alertService.showErrorMessage(
            err.error.responseCode,
            err.error.responseMessage
          );
        },
      });
  }
}
