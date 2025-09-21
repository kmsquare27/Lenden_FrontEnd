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
  activeTab: string = 'details';
  showBalance: boolean = false;
  balanceTimeout: any;
  balanceAmount: string = '0.00';
  isAnimating: boolean = false;
  shouldAnimate: boolean = false;

  tabs = [
    { id: 'details', label: 'Details', active: true },
    { id: 'profile-limit', label: 'Profile Limit', active: false },
    { id: 'kyc-info', label: 'KYC Info', active: false },
    { id: 'device-info', label: 'Device Info', active: false },
    { id: 'transaction-history', label: 'Transaction History', active: false },
    { id: 'operator-activity', label: 'Operator Activity', active: false },
    { id: 'tokenization-info', label: 'Tokenization Info', active: false },
    { id: 'block-status', label: 'Block Status', active: false },
    { id: 'reset-pin-history', label: 'Reset PIN History', active: false }
  ];

  profileLimits = [
    {
      featureName: 'Cash In',
      appUsage: '৳ 20,500.00',
      ussdUsage: '৳ 15,000.00',
      total: '৳ 35,000.00',
      limit: '৳ 50,000.00',
      remaining: '৳ 15,000.00',
      count: '03/10'
    },
    {
      featureName: 'Add Money',
      appUsage: '৳ 20,500.00',
      ussdUsage: '৳ 15,000.00',
      total: '৳ 35,000.00',
      limit: '৳ 50,000.00',
      remaining: '৳ 15,000.00',
      count: '07/10'
    },
    {
      featureName: 'Send Money',
      appUsage: '৳ 20,500.00',
      ussdUsage: '৳ 15,000.00',
      total: '৳ 35,000.00',
      limit: '৳ 50,000.00',
      remaining: '৳ 15,000.00',
      count: '04/10'
    },
    {
      featureName: 'Cash Out',
      appUsage: '৳ 20,500.00',
      ussdUsage: '৳ 15,000.00',
      total: '৳ 35,000.00',
      limit: '৳ 50,000.00',
      remaining: '৳ 15,000.00',
      count: '06/10'
    }
  ];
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
  }

  ngOnDestroy(): void {
    if (this.balanceTimeout) {
      clearTimeout(this.balanceTimeout);
    }

    this.unsubscribe$.next(true);
    this.unsubscribe$.complete();
  }

  loadUserDetails(): void {
    this.customerCareService.getUserDetails(this.userId)
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe({
        next: (response: UserDetailsResponse) => {
          if (response && response.responseCode === 'S100000') {
            this.userDetails = response.data || {};
          }
        },
        error: (err) => {
          console.error('Error fetching user details:', err);
        }
      });
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
    this.tabs.forEach(tab => {
      tab.active = tab.id === tabId;
    });
  }

  toggleBalance(): void {
    if (this.isAnimating) {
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
            this.balanceAmount = response.data?.balance || '0.00';
            this.showBalance = true;

            this.balanceTimeout = setTimeout(() => {
              this.showBalance = false;
              this.balanceTimeout = null;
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
}
