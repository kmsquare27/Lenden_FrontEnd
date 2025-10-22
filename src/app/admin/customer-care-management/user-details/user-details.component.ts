import {
  Component,
  OnInit,
  OnDestroy,
  ViewEncapsulation,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { CustomerCareService } from '../customer-care.service';
import { Subject, takeUntil } from 'rxjs';
import {
  UserDetailsData,
  UserDetailsResponse,
} from './user-details-response.interface';
import {
  AccountStatus,
  KYCStatus,
  USER_STATUS,
  UserType,
} from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { format, isAfter } from 'date-fns';

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class UserDetailsComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('tabContainer') tabContainer!: ElementRef<HTMLDivElement>;

  userId: string = '';
  userType: string = '';
  userDetailsData!: UserDetailsData;
  activeIndex: number = 0;
  showBalance: boolean = false;
  balanceTimeout: any;
  balanceAmount: string = '0.00';
  isAnimating: boolean = false;
  shouldAnimate: boolean = false;
  isLoading: boolean = true;
  showWalletBalancesModal: boolean = false;
  walletBalances: any[] = [];
  cbsAccountBalance: number = 0;
  canScrollLeft: boolean = false;
  canScrollRight: boolean = false;

  // Suspend Account Dialog Properties
  showSuspendDialog: boolean = false;
  suspendReason: string = '';
  isSubmittingSuspend: boolean = false;
  accountStatus = AccountStatus;

  // Change Status (Block/Unblock) Dialog Properties
  showChangeStatusDialog: boolean = false;
  changeStatusReason: string = '';
  unblockDate: Date | null = null;
  isSubmittingChangeStatus: boolean = false;
  minDate: Date = new Date();

  // Track all timeouts for cleanup
  private scrollTimeouts: Set<any> = new Set();
  private resizeListener?: () => void;
  private scrollListener?: () => void;

  scrollableTabs = [
    { id: 'details', title: 'Details', content: 'details' },
    { id: 'kyc-info', title: 'KYC Info', content: 'kyc-info' },
    { id: 'profile-limit', title: 'Profile Limit', content: 'profile-limit' },
    { id: 'device-info', title: 'Device Info', content: 'device-info' },
    {
      id: 'transaction-history',
      title: 'Transaction History',
      content: 'transaction-history',
    },
    {
      id: 'operator-activity',
      title: 'Operator Activity',
      content: 'operator-activity',
    },
    { id: 'complain-info', title: 'Complain Info', content: 'complain-info' },
    // { id: 'tokenization-info', title: 'Tokenization Info', content: 'tokenization-info' },
    { id: 'block-status', title: 'Block Status', content: 'block-status' },
    { id: 'audit-log', title: 'Audit Log', content: 'audit-log' },
    {
      id: 'reset-pin-history',
      title: 'Reset PIN History',
      content: 'reset-pin-history',
    },
  ];

  // Keep the old activeTab for backward compatibility with existing tab components
  get activeTab(): string {
    return this.scrollableTabs[this.activeIndex]?.content || 'details';
  }

  // Getter for userDetails to maintain compatibility with template
  get userDetails(): UserDetailsData {
    return this.userDetailsData;
  }

  // Getter for formatted balance button label with fixed width
  get balanceButtonLabel(): string {
    if (!this.showBalance || !this.balanceAmount) {
      return 'Show Balance';
    }
    return this.formatBalanceForButton(parseFloat(this.balanceAmount));
  }

  get isEligibleToShowBalance(): boolean {
    return !!(
      this.userDetailsData?.basicInformation &&
      this.userDetailsData?.basicInformation?.userLevel ===
        KYCStatus.KYC_APPROVED
    );
  }

  // Format balance with comma separation and two decimal places using Angular DecimalPipe
  private formatBalanceForButton(amount: number): string {
    // Use Angular's DecimalPipe: '1.2-2' means min 1 integer digit, min 2 and max 2 decimal places
    return this.decimalPipe.transform(amount, '1.2-2') || '0.00';
  }

  unsubscribe$ = new Subject<boolean>();

  constructor(
    private route: ActivatedRoute,
    private customerCareService: CustomerCareService,
    private alertService: AlertService,
    private decimalPipe: DecimalPipe
  ) {}

  ngOnInit(): void {
    this.route.params.pipe(takeUntil(this.unsubscribe$)).subscribe((params) => {
      this.userId = params['userIdentity'];
      // this.userType = params['type'];
      this.loadUserDetails();
    });

    // Initialize the first tab as active
    this.activeIndex = 0;
  }

  ngAfterViewInit(): void {
    // Initial update with longer delay to ensure DOM is fully rendered
    const timeout = setTimeout(() => {
      this.updateScrollButtons();
      // Update again after a slightly longer delay to catch any late rendering
      const timeout2 = setTimeout(() => this.updateScrollButtons(), 200);
      this.scrollTimeouts.add(timeout2);
    }, 300);
    this.scrollTimeouts.add(timeout);

    // Add resize listener to update scroll buttons on window resize
    this.resizeListener = () => this.updateScrollButtons();
    window.addEventListener('resize', this.resizeListener);

    // Add scroll listener to update scroll buttons on scroll
    if (this.tabContainer) {
      this.scrollListener = () => this.updateScrollButtons();
      this.tabContainer.nativeElement.addEventListener(
        'scroll',
        this.scrollListener
      );
    }
  }

  ngOnDestroy(): void {
    // Clear balance timeout
    if (this.balanceTimeout) {
      clearTimeout(this.balanceTimeout);
      this.balanceTimeout = null;
    }

    // Clear all scroll-related timeouts
    this.scrollTimeouts.forEach((timeout) => clearTimeout(timeout));
    this.scrollTimeouts.clear();

    // Remove event listeners
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
    }
    if (this.scrollListener && this.tabContainer) {
      this.tabContainer.nativeElement.removeEventListener(
        'scroll',
        this.scrollListener
      );
    }

    // Clear the cached balance data for this user
    this.customerCareService.clearBalanceCache(this.userId);

    // Unsubscribe from all observables
    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  getStatusLabel(statusCode: number): string {
    switch (statusCode) {
      case this.accountStatus.BASIC_USER:
      case this.accountStatus.ACTIVE:
        return 'Active';
      case this.accountStatus.ACCOUNT_LOCKED_FOR_PASSWORD_CHANGE:
        return 'Locked';
      case this.accountStatus.ACCOUNT_RESTRICTED:
        return 'Restricted';
      case this.accountStatus.ACCOUNT_TEMPORARY_BLOCK:
        return 'Temporary Blocked';
      case this.accountStatus.ACCOUNT_CLOSED:
        return 'Suspended';
      case this.accountStatus.UNAUTHORIZED_USER_FORCE_PASSWORD_CHANGE:
      case this.accountStatus.FORCE_PASSWORD_CHANGED:
        return 'Password Changed';
      case this.accountStatus.PASSWORD_EXPIRED:
        return 'Password Expired';
      case this.accountStatus.UNAUTHORIZED_USER:
        return 'Unauthorized';
      case this.accountStatus.USER_PIN_NOT_SET:
        return 'PIN Not Set';
      case this.accountStatus.DEVICE_BINDING:
        return 'Device Binding';
      case this.accountStatus.FORGOT_PASSWORD:
        return 'Forgot Password';
      case this.accountStatus.PIN_CHANGE_REQUIRED:
        return 'PIN Change Required';
      default:
        return 'Unknown';
    }
  }

  loadUserDetails(): void {
    this.isLoading = true;
    this.customerCareService
      .getUserDetails(this.userId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: UserDetailsResponse) => {
          if (response && response.responseCode === 'S100000') {
            this.userDetailsData = response.data || ({} as UserDetailsData);
          }
          this.isLoading = false;
          if (this.userDetailsData.userType !== undefined) {
            this.userType = UserType[this.userDetailsData.userType] || '';
          }

          // Update scroll buttons after loading completes and tabs are visible
          const timeout = setTimeout(() => this.updateScrollButtons(), 100);
          this.scrollTimeouts.add(timeout);
        },
        error: (err) => {
          console.error('Error fetching user details:', err);
          this.isLoading = false;

          // Update scroll buttons even on error
          const timeout = setTimeout(() => this.updateScrollButtons(), 100);
          this.scrollTimeouts.add(timeout);
        },
      });
  }

  setActiveTab(tabId: string): void {
    const tabIndex = this.scrollableTabs.findIndex((tab) => tab.id === tabId);
    if (tabIndex >= 0) {
      this.activeIndex = tabIndex;
      this.scrollActiveTabIntoView();
      const timeout = setTimeout(() => this.updateScrollButtons(), 300);
      this.scrollTimeouts.add(timeout);
    }
  }

  onTabChange(event: any): void {
    this.activeIndex = event.index;
    this.scrollActiveTabIntoView();
    const timeout = setTimeout(() => this.updateScrollButtons(), 300);
    this.scrollTimeouts.add(timeout);
  }

  private scrollActiveTabIntoView(): void {
    const timeout = setTimeout(() => {
      const buttons = document.querySelectorAll('button');
      const activeButton = Array.from(buttons).find(
        (btn) =>
          btn.classList.contains('bg-blue-500') ||
          btn.textContent?.trim() ===
            this.scrollableTabs[this.activeIndex]?.title
      );

      if (activeButton) {
        activeButton.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    }, 100);
    this.scrollTimeouts.add(timeout);
  }

  toggleBalance(): void {
    if (this.isAnimating || this.isLoading) {
      return;
    }

    if (!this.isEligibleToShowBalance) {
      this.alertService.showWarningMessage(
        'Balance information is available only for KYC Approved users.'
      );
      return;
    }

    if (this.balanceTimeout) {
      clearTimeout(this.balanceTimeout);
      this.balanceTimeout = null;
    }

    if (!this.showBalance) {
      this.isAnimating = true;

      this.customerCareService
        .getUserBalance(this.userId)
        .pipe(takeUntil(this.unsubscribe$))
        .subscribe((response) => {
          if (response && response.responseCode == 'S100000') {
            this.balanceAmount = response.data?.cbsAccountBalance || '0.00';
            // Also store wallet balances for later use
            this.cbsAccountBalance = response.data?.cbsAccountBalance || '0.00';
            this.walletBalances = response.data?.walletBalances || [];
            this.showBalance = true;

            this.balanceTimeout = setTimeout(() => {
              this.showBalance = false;
              this.balanceTimeout = null;
              clearTimeout(this.balanceTimeout);
            }, 5000);
          }

          this.isAnimating = false;
        });
    } else {
      this.showBalance = false;
    }
  }

  sendAuthCode(): void {
    // Implementation for sending auth code
  }

  suspendAccount(): void {
    this.showSuspendDialog = true;
    this.suspendReason = '';
  }

  get suspendButtonLabel(): string {
    if (
      this.userDetailsData?.basicInformation &&
      [this.accountStatus.ACCOUNT_CLOSED].includes(
        this.userDetailsData.basicInformation.accountStatus
      )
    ) {
      return 'Activate Account';
    }

    return 'Suspend Account';
  }

  onSuspendDialogSubmit(): void {
    if (!this.suspendReason.trim()) {
      return;
    }

    this.isSubmittingSuspend = true;

    const newStatus =
      this.userDetailsData?.basicInformation &&
      this.userDetailsData.basicInformation.accountStatus ===
        this.accountStatus.ACCOUNT_CLOSED
        ? this.accountStatus.ACTIVE
        : this.accountStatus.ACCOUNT_CLOSED;

    const action =
      newStatus === this.accountStatus.ACTIVE ? 'ACTIVATE' : 'SUSPEND';
    // Prepare data for temp request service
    const data = {
      userIdentity: this.userId,
      accountStatus: newStatus,
      action: action,
      reason: this.suspendReason.trim(),
      actionDate: new Date().toISOString(),
    };

    const displayData = JSON.stringify({
      userIdentity: this.userId,
      accountStatus: newStatus,
      action: action,
      reason: this.suspendReason.trim(),
      actionDate: new Date().toISOString(),
    });

    const remarksDetails =
      'User Account ' +
      (newStatus === this.accountStatus.ACTIVE ? 'Activation' : 'Suspension') +
      ' | User: ' +
      this.userId +
      ' | Reason: ' +
      this.suspendReason.trim() +
      ' | Timestamp: ' +
      new Date().toISOString();

    this.customerCareService
      .updateUserAccountStatus(this.userId, data, displayData, remarksDetails)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          if (response && response.body?.responseCode === 'S100000') {
            this.alertService.showSuccessMessage(
              `Account ${action} request submitted successfully`
            );
            this.showSuspendDialog = false;
            this.suspendReason = '';
          } else {
            this.alertService.showResponseAlert(
              response?.body?.responseCode || 'E000106',
              response?.body?.responseMessage
            );
          }
          this.isSubmittingSuspend = false;
        },
        error: (err) => {
          console.error('Error updating account status:', err);
          this.isSubmittingSuspend = false;
        },
      });
  }

  onSuspendDialogCancel(): void {
    this.showSuspendDialog = false;
    this.suspendReason = '';
  }

  changeStatus(): void {
    const notEligibleToChangeStatus =
      !this.isAccountBlocked() && this.isAccountSuspended();

    if (notEligibleToChangeStatus) {
      this.alertService.showWarningMessage(
        'Cannot change status of an account that is suspended. Please activate the account first.'
      );
      return;
    }

    this.showChangeStatusDialog = true;
    this.changeStatusReason = '';
    this.unblockDate = null;
    this.minDate = new Date();
    this.minDate.setDate(this.minDate.getDate() + 1);
  }

  get changeStatusButtonLabel(): string {
    if (this.isAccountBlocked()) {
      return 'Unblock Account';
    }
    return 'Block Account';
  }

  get changeStatusDialogTitle(): string {
    if (this.isAccountBlocked()) {
      return 'Unblock Account';
    }
    return 'Block Account';
  }

  isAccountBlocked(): boolean {
    return !!(
      this.userDetailsData?.basicInformation &&
      this.userDetailsData.basicInformation.accountStatus ===
        this.accountStatus.ACCOUNT_TEMPORARY_BLOCK
    );
  }

  isAccountSuspended(): boolean {
    return !!(
      this.userDetailsData?.basicInformation &&
      this.userDetailsData.basicInformation.accountStatus ===
        this.accountStatus.ACCOUNT_CLOSED
    );
  }

  onChangeStatusDialogSubmit(): void {
    if (!this.changeStatusReason.trim()) {
      this.alertService.showErrorMessage('Reason is required');
      return;
    }

    if (!this.isAccountBlocked() && !this.unblockDate) {
      this.alertService.showErrorMessage(
        'Unlock date is required for blocking account'
      );
      return;
    }

    // Validate future date
    if (!this.isAccountBlocked() && this.unblockDate) {
      const today = new Date();
      const selectedDate = new Date(this.unblockDate);

      if (!isAfter(selectedDate, today)) {
        this.alertService.showErrorMessage('Unlock date must be a future date');
        return;
      }
    }

    this.isSubmittingChangeStatus = true;

    const payload: any = {
      reason: this.changeStatusReason.trim(),
    };

    // Add unblock date only for blocking
    if (!this.isAccountBlocked() && this.unblockDate) {
      payload.unblockDate = format(this.unblockDate, 'yyyy-MM-dd');
    }

    // Prepare data for temp request service
    const data = {
      userIdentity: this.userId,
      reason: this.changeStatusReason.trim(),
      actionDate: new Date().toISOString(),
      ...(payload.unblockDate && { unblockDate: payload.unblockDate }),
    };

    const displayData = JSON.stringify({
      userIdentity: this.userId,
      action: this.isAccountBlocked() ? 'Unblock User' : 'Block User',
      reason: this.changeStatusReason.trim(),
      ...(payload.unblockDate && { unblockDate: payload.unblockDate }),
    });

    const remarksDetails =
      'User Account ' +
      (this.isAccountBlocked() ? 'Unblocking' : 'Blocking') +
      ' | Reason: ' +
      this.changeStatusReason.trim() +
      (payload.unblockDate ? ' | Unlock Date: ' + payload.unblockDate : '') +
      ' | Timestamp: ' +
      new Date().toISOString();

    const apiCall = this.isAccountBlocked()
      ? this.customerCareService.unblockUser(
          this.userId,
          data,
          displayData,
          remarksDetails
        )
      : this.customerCareService.blockUser(
          this.userId,
          data,
          displayData,
          remarksDetails
        );

    apiCall.pipe(takeUntil(this.unsubscribe$)).subscribe({
      next: (response) => {
        if (response && response.body.responseCode === 'S100000') {
          const actionText = this.isAccountBlocked()
            ? 'unblocking'
            : 'blocking';
          this.alertService.showSuccessMessage(
            `Account ${actionText} request submitted successfully`
          );
          this.showChangeStatusDialog = false;
          this.changeStatusReason = '';
          this.unblockDate = null;
        } else {
          this.alertService.showResponseAlert(
            response?.body.responseCode || 'E000106',
            response?.body.responseMessage
          );
        }
        this.isSubmittingChangeStatus = false;
      },
      error: (err) => {
        console.error('Error updating account status:', err);
        this.isSubmittingChangeStatus = false;
      },
    });
  }

  onChangeStatusDialogCancel(): void {
    this.showChangeStatusDialog = false;
    this.changeStatusReason = '';
    this.unblockDate = null;
  }

  showWalletBalances(): void {
    if (!this.isEligibleToShowBalance) {
      this.alertService.showWarningMessage(
        'Wallet balance information is available only for KYC Approved users.'
      );
      return;
    }

    // If data is already loaded (from Show Balance button), just show the modal
    if (this.walletBalances.length > 0 || this.cbsAccountBalance > 0) {
      this.showWalletBalancesModal = true;
      return;
    }

    // Otherwise, fetch the data
    this.showWalletBalancesModal = true;

    this.customerCareService
      .getUserBalance(this.userId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          if (response && response.responseCode === 'S100000') {
            this.cbsAccountBalance = response.data?.cbsAccountBalance || 0;
            this.walletBalances = response.data?.walletBalances || [];
            this.balanceAmount = response.data?.cbsAccountBalance || '0.00';
          }
        },
        error: (err) => {
          console.error('Error fetching wallet balances:', err);
        },
      });
  }

  hideWalletBalancesModal(): void {
    this.showWalletBalancesModal = false;
    this.walletBalances = [];
    this.cbsAccountBalance = 0;
  }

  // Tab scroll functionality
  scrollTabsLeft(): void {
    if (this.tabContainer) {
      const container = this.tabContainer.nativeElement;
      container.scrollBy({ left: -200, behavior: 'smooth' });
      const timeout = setTimeout(() => this.updateScrollButtons(), 300);
      this.scrollTimeouts.add(timeout);
    }
  }

  scrollTabsRight(): void {
    if (this.tabContainer) {
      const container = this.tabContainer.nativeElement;
      container.scrollBy({ left: 200, behavior: 'smooth' });
      const timeout = setTimeout(() => this.updateScrollButtons(), 300);
      this.scrollTimeouts.add(timeout);
    }
  }

  updateScrollButtons(): void {
    if (this.tabContainer) {
      const container = this.tabContainer.nativeElement;
      this.canScrollLeft = container.scrollLeft > 0;
      this.canScrollRight =
        container.scrollLeft < container.scrollWidth - container.clientWidth;
    }
  }
}
