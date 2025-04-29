import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DashboardService } from './dashboard.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent {
  getBalance: any[] = [];

  // Icon and border color mapping by balance type
  // iconMapping: { [key: string]: string } = {
  //   'Customer Balance': '../../../assets/images/dashboard/customer_balance.png',
  //   'Agent Balance': '../../../assets/images/dashboard/agent_balance.png',
  //   'Distributor Balance': '../../../assets/images/dashboard/distributor_balance.png',
  //   'Merchant Balance': '../../../assets/images/dashboard/merchant_balance.png',
  //   'DSR Balance': '../../../assets/images/dashboard/dsr_balance.png',
  //   'PRA Balance': '../../../assets/images/dashboard/pra_balance.png',
  // };
  iconMapping: { [key: string]: string } = {
    'Customer Balance': 'assets/images/dashboard/customer_balance.png',
    'Agent Balance': 'assets/images/dashboard/agent_balance.png',
    'Distributor Balance': 'assets/images/dashboard/distributor_balance.png',
    'Merchant Balance': 'assets/images/dashboard/merchant_balance.png',
    'DSR Balance': 'assets/images/dashboard/dsr_balance.png',
    'PRA Balance': 'assets/images/dashboard/pra_balance.png',
  };

  colorMapping: { [key: string]: string } = {
    'Customer Balance': 'border-[#6F42C1]',
    'Agent Balance': 'border-[#37B8CC]',
    'Distributor Balance': 'border-[#4E73DF]',
    'Merchant Balance': 'border-yellow-500',
    'DSR Balance': 'border-teal-500',
    'PRA Balance': 'border-red-500',
  };

  constructor(
    public router: Router,
    private dashboardService: DashboardService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.getTotalBalance();
  }

  getTotalBalance() {
    this.dashboardService.getTotalBalance().subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.getBalance = res.data;
        } else {
          this.alertService.showErrorMessage('Failed to load balance');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load balance');
      },
    });
  }

  getIconPath(balanceType: string): string {
    console.log(this.iconMapping[balanceType]);
    return (
      this.iconMapping[balanceType] ||
      '../../../assets/images/dashboard/default.png'
    );
  }

  getBorderClass(balanceType: string): string {
    return this.colorMapping[balanceType] || 'border-indigo-500';
  }

  formatBalance(balance: string): string {
    return '৳ ' + balance;
  }
}
