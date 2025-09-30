import { Component, OnInit, OnDestroy, ViewEncapsulation } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CustomerCareService } from '../customer-care.service';
import { Subject, takeUntil } from 'rxjs';
import { UserDetails, UserDetailsResponse } from './user-details-response.interface';

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class UserDetailsComponent implements OnInit, OnDestroy {
  userId: string = '';
  userType: string = '';
  userDetails!: UserDetails;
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

  scrollableTabs = [
    { id: 'details', title: 'Details', content: 'details' },
    { id: 'profile-limit', title: 'Profile Limit', content: 'profile-limit' },
    { id: 'kyc-info', title: 'KYC Info', content: 'kyc-info' },
    { id: 'device-info', title: 'Device Info', content: 'device-info' },
    { id: 'transaction-history', title: 'Transaction History', content: 'transaction-history' },
    { id: 'operator-activity', title: 'Operator Activity', content: 'operator-activity' },
    { id: 'tokenization-info', title: 'Tokenization Info', content: 'tokenization-info' },
    { id: 'block-status', title: 'Block Status', content: 'block-status' },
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

  // Format balance with abbreviations (K, M, B, T) for large numbers
  private formatBalanceForButton(amount: number): string {
    const absAmount = Math.abs(amount);

    // Handle zero and small numbers (less than 100,000)
    if (absAmount < 100000) {
      return amount.toFixed(2);
    }

    // Hundreds of thousands to less than a million (use K for cleaner display)
    if (absAmount < 1000000) {
      return (amount / 1000).toFixed(1) + ' K';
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
    private customerCareService: CustomerCareService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.userId = params['userIdentity'];
      this.userType = params['type'];
      this.loadUserDetails();
    });

    // Initialize the first tab as active
    this.activeIndex = 0;
  }

  ngOnDestroy(): void {
    if (this.balanceTimeout) {
      clearTimeout(this.balanceTimeout);
    }

    // Clear the cached balance data for this user
    this.customerCareService.clearBalanceCache(this.userId);

    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadUserDetails(): void {
    this.isLoading = true;
    this.customerCareService.getUserDetails(this.userId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: UserDetailsResponse) => {
          if (response && response.responseCode === 'S100000') {
            this.userDetails = response.data || {};
          }
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error fetching user details:', err);
          this.isLoading = false;
        }
      });
  }

  setActiveTab(tabId: string): void {
    const tabIndex = this.scrollableTabs.findIndex(tab => tab.id === tabId);
    if (tabIndex >= 0) {
      this.activeIndex = tabIndex;
      this.scrollActiveTabIntoView();
    }
  }

  onTabChange(event: any): void {
    this.activeIndex = event.index;
    this.scrollActiveTabIntoView();
  }

  private scrollActiveTabIntoView(): void {
    setTimeout(() => {
      // Find the active button using the new structure
      const buttons = document.querySelectorAll('button');
      const activeButton = Array.from(buttons).find(btn =>
        btn.classList.contains('bg-blue-500') || btn.textContent?.trim() === this.scrollableTabs[this.activeIndex]?.title
      );

      if (activeButton) {
        activeButton.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }, 100);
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
    console.log('Send Auth Code clicked');
  }

  suspendAccount(): void {
    // Implementation for suspending account
    console.log('Suspend Account clicked');
  }

  changeStatus(): void {
    // Implementation for changing status
    console.log('Change Status clicked');
  }

  changeAccountType(): void {
    // Implementation for changing account type
    console.log('Change Account Type clicked');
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
}
