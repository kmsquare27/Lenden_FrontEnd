import { Component, OnInit, OnDestroy, ViewEncapsulation, ViewChild, ElementRef, AfterViewInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CustomerCareService } from '../customer-care.service';
import { Subject, takeUntil } from 'rxjs';
import { UserDetailsData, UserDetailsResponse } from './user-details-response.interface';
import { AccountStatus, UserType } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss'],
  encapsulation: ViewEncapsulation.None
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
  unlockDate: Date | null = null;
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
    { id: 'transaction-history', title: 'Transaction History', content: 'transaction-history' },
    { id: 'operator-activity', title: 'Operator Activity', content: 'operator-activity' },
    { id: 'complain-info', title: 'Complain Info', content: 'complain-info' },
    // { id: 'tokenization-info', title: 'Tokenization Info', content: 'tokenization-info' },
    { id: 'block-status', title: 'Block Status', content: 'block-status' },
    { id: 'audit-log', title: 'Audit Log', content: 'audit-log' },
    { id: 'reset-pin-history', title: 'Reset PIN History', content: 'reset-pin-history' },
  ];

  // Keep the old activeTab for backward compatibility with existing tab components
  get activeTab(): string {
    return this.scrollableTabs[this.activeIndex]?.content || 'details';
  }

  // Getter for formatted balance button label with fixed width
  get balanceButtonLabel(): string {
    if (!this.showBalance || !this.balanceAmount) {
      return 'Show Balance';
    }
    return this.formatBalanceForButton(parseFloat(this.balanceAmount));
  }

  // Format balance with abbreviations (K, L, M, B, T) for large numbers
  private formatBalanceForButton(amount: number): string {
    const absAmount = Math.abs(amount);

    // Handle zero and small numbers (less than 100,000)
    if (absAmount < 100000) {
      return amount.toFixed(2);
    }

    // Hundreds of thousands to less than a million (use K for cleaner display)
    if (absAmount < 1000000) {
      return (amount / 1000).toFixed(2) + ' K';
    }

    // Lac (L)
    if (absAmount < 100000000) {
      return (amount / 100000).toFixed(2) + ' L';
    }

    // Millions (M)
    if (absAmount < 1000000000) {
      return (amount / 1000000).toFixed(2) + ' M';
    }

    // Billions (B)
    if (absAmount < 1000000000000) {
      return (amount / 1000000000).toFixed(2) + ' B';
    }

    // Trillions (T)
    return (amount / 1000000000000).toFixed(2) + ' T';
  }

  unsubscribe$ = new Subject<boolean>();

  constructor(
    private route: ActivatedRoute,
    private customerCareService: CustomerCareService,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.route.params
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(params => {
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
      this.tabContainer.nativeElement.addEventListener('scroll', this.scrollListener);
    }
  }

  ngOnDestroy(): void {
    // Clear balance timeout
    if (this.balanceTimeout) {
      clearTimeout(this.balanceTimeout);
      this.balanceTimeout = null;
    }

    // Clear all scroll-related timeouts
    this.scrollTimeouts.forEach(timeout => clearTimeout(timeout));
    this.scrollTimeouts.clear();

    // Remove event listeners
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
    }
    if (this.scrollListener && this.tabContainer) {
      this.tabContainer.nativeElement.removeEventListener('scroll', this.scrollListener);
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
    this.customerCareService.getUserDetails(this.userId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: UserDetailsResponse) => {
          if (response && response.responseCode === 'S100000') {
            this.userDetailsData = response.data || {} as UserDetailsData;
          }
          this.isLoading = false;
          if (this.userDetailsData.userType !== undefined){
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
        }
      });
  }

  setActiveTab(tabId: string): void {
    const tabIndex = this.scrollableTabs.findIndex(tab => tab.id === tabId);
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
      const activeButton = Array.from(buttons).find(btn =>
        btn.classList.contains('bg-blue-500') || btn.textContent?.trim() === this.scrollableTabs[this.activeIndex]?.title
      );

      if (activeButton) {
        activeButton.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }, 100);
    this.scrollTimeouts.add(timeout);
  }

  toggleBalance(): void {
    if (this.isAnimating || this.isLoading) {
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
        .subscribe(response => {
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
    if (this.userDetailsData?.basicInformation && [this.accountStatus.ACCOUNT_TEMPORARY_BLOCK, this.accountStatus.ACCOUNT_CLOSED].includes(this.userDetailsData.basicInformation.accountStatus)) {
      return 'Activate Account';
    }

    return 'Suspend Account';
  }

  onSuspendDialogSubmit(): void {
    if (!this.suspendReason.trim()) {
      return;
    }

    this.isSubmittingSuspend = true;

    const newStatus = this.userDetailsData?.basicInformation && this.userDetailsData.basicInformation.accountStatus === this.accountStatus.ACCOUNT_TEMPORARY_BLOCK ? this.accountStatus.ACTIVE : this.accountStatus.ACCOUNT_TEMPORARY_BLOCK;
    const payload = {
      accountStatus: newStatus,
      reason: this.suspendReason.trim()
    };

    this.customerCareService.updateAccountStatus(this.userId, payload)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          if (response && response.responseCode === 'S100000') {
            // Update the local user details
            if (this.userDetailsData?.basicInformation) {
              this.userDetailsData.basicInformation.accountStatus = newStatus;
              this.userDetailsData.basicInformation.isActive = newStatus === this.accountStatus.ACTIVE;
            }

            // Close dialog and reset form
            this.showSuspendDialog = false;
            this.suspendReason = '';

            // Show success message
            const actionText = newStatus === this.accountStatus.ACTIVE ? 'activated' : 'suspended';
            this.alertService.showSuccessMessage(`Account has been ${actionText} successfully`);
          } else {
            this.alertService.showResponseAlert(response?.responseCode || 'E000106', response?.responseMessage || 'Failed to update account status');
          }
          this.isSubmittingSuspend = false;
        },
        error: (err) => {
          console.error('Error updating account status:', err);
          this.alertService.showErrorMessage('An error occurred while updating account status');
          this.isSubmittingSuspend = false;
        }
      });
  }

  onSuspendDialogCancel(): void {
    this.showSuspendDialog = false;
    this.suspendReason = '';
  }

  changeStatus(): void {
    this.showChangeStatusDialog = true;
    this.changeStatusReason = '';
    this.unlockDate = null;
    // Set minimum date to tomorrow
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
    return !!(this.userDetailsData?.basicInformation &&
           [this.accountStatus.ACCOUNT_TEMPORARY_BLOCK, this.accountStatus.ACCOUNT_CLOSED].includes(this.userDetailsData.basicInformation.accountStatus));
  }

  onChangeStatusDialogSubmit(): void {
    if (!this.changeStatusReason.trim()) {
      this.alertService.showErrorMessage('Reason is required');
      return;
    }

    if (!this.isAccountBlocked() && !this.unlockDate) {
      this.alertService.showErrorMessage('Unlock date is required for blocking account');
      return;
    }

    // Validate future date
    if (!this.isAccountBlocked() && this.unlockDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const selectedDate = new Date(this.unlockDate);
      selectedDate.setHours(0, 0, 0, 0);

      if (selectedDate <= today) {
        this.alertService.showErrorMessage('Unlock date must be a future date');
        return;
      }
    }

    this.isSubmittingChangeStatus = true;

    const payload: any = {
      reason: this.changeStatusReason.trim()
    };

    // Add unlock date only for blocking
    if (!this.isAccountBlocked() && this.unlockDate) {
      payload.unlockDate = this.formatDateForAPI(this.unlockDate);
    }

    const apiCall = this.isAccountBlocked()
      ? this.customerCareService.unblockAccount(this.userId, payload)
      : this.customerCareService.blockAccount(this.userId, payload);

    apiCall.pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response) => {
          if (response && response.responseCode === 'S100000') {
            // Update the local user details - refresh the entire user details
            this.loadUserDetails();

            // Close dialog and reset form
            this.showChangeStatusDialog = false;
            this.changeStatusReason = '';
            this.unlockDate = null;

            // Show success message
            const actionText = this.isAccountBlocked() ? 'unblocked' : 'blocked';
            this.alertService.showSuccessMessage(`Account has been ${actionText} successfully`);
          } else {
            this.alertService.showResponseAlert(response?.responseCode || 'E000106', response?.responseMessage || 'Failed to update account status');
          }
          this.isSubmittingChangeStatus = false;
        },
        error: (err) => {
          console.error('Error updating account status:', err);
          this.alertService.showErrorMessage('An error occurred while updating account status');
          this.isSubmittingChangeStatus = false;
        }
      });
  }

  onChangeStatusDialogCancel(): void {
    this.showChangeStatusDialog = false;
    this.changeStatusReason = '';
    this.unlockDate = null;
  }

  private formatDateForAPI(date: Date): string {
    // Format date as YYYY-MM-DD or as required by your API
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  changeAccountType(): void {
    // Implementation for changing account type
  }

  showWalletBalances(): void {
    // If data is already loaded (from Show Balance button), just show the modal
    if (this.walletBalances.length > 0 || this.cbsAccountBalance > 0) {
      this.showWalletBalancesModal = true;
      return;
    }

    // Otherwise, fetch the data
    this.showWalletBalancesModal = true;

    this.customerCareService.getUserBalance(this.userId)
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
        }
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
      this.canScrollRight = container.scrollLeft < (container.scrollWidth - container.clientWidth);
    }
  }

  // Helper method to safely clear a timeout and remove it from the set
  private clearTrackedTimeout(timeout: any): void {
    if (timeout) {
      clearTimeout(timeout);
      this.scrollTimeouts.delete(timeout);
    }
  }
}
