import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-user-details',
  templateUrl: './user-details.component.html',
  styleUrls: ['./user-details.component.scss']
})
export class UserDetailsComponent implements OnInit {
  userId: string = '';
  userDetails: any = {};
  activeTab: string = 'details';
  showBalance: boolean = false;

  tabs = [
    { id: 'details', label: 'Details', active: true },
    { id: 'profile-limit', label: 'Profile Limit', active: false },
    { id: 'kyc-info', label: 'KYC Info', active: false },
    { id: 'device-info', label: 'Device Info', active: false },
    { id: 'transaction-history', label: 'Transaction History', active: false },
    { id: 'operator-activity', label: 'Operator Activity', active: false },
    { id: 'tokenization-info', label: 'Tokenization Info', active: false },
    { id: 'block-status', label: 'Block Status', active: false },
    { id: 'reset-pin-history', label: 'Reset PIN History', active: false },
    { id: 'dps', label: 'DPS', active: false }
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

  constructor(
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.userId = params['id'];
      this.loadUserDetails();
    });
  }

  loadUserDetails(): void {
    // Mock data - replace with actual service call
    this.userDetails = {
      customerId: 'CU-01896723511',
      fullName: 'Mr. Amin Hossain S. Ali',
      phoneNumber: '01896723511',
      status: 'Active',
      balance: '৳ 3000.00',
      userType: 'Customer',
      avatar: 'MR',
      fatherNameBangla: 'মোঃ আমির হোসেন',
      motherNameBangla: 'মেহেরুন্নেসা খাতুন',
      fullNameBangla: 'জনাব আমিন হোসেন এস. আলী',
      dob: 'July 2, 1992',
      pinSetDateTime: 'March 12, 2026 12:23:56',
      mobileNumber: '01896723511',
      nidNumber: '23218967235l1',
      incomeSource: 'Family Business',
      email: 'sazzad223533@gmail.com',
      address: 'House 02, Road no 02, Mirpur 10, Dhaka',
      registrationDate: 'March 12, 2026 12:23:56',
      lastLogin: 'March 12, 2026 12:23:56',
      linkedAccounts: 'Wallet Savings',
      linkedApps: 'Hoichoi Chorki Toffee'
    };
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
    this.tabs.forEach(tab => {
      tab.active = tab.id === tabId;
    });
  }

  toggleBalance(): void {
    this.showBalance = !this.showBalance;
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

  getActiveTabLabel(): string {
    const activeTab = this.tabs.find(tab => tab.id === this.activeTab);
    return activeTab ? activeTab.label : '';
  }
}
