import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import * as _ from 'lodash';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DashboardService } from './dashboard.service';
@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html',
    styleUrls: ['./dashboard.component.scss'],
    standalone: false
})
export class DashboardComponent implements OnInit {
  getBalance: any[] = [];
  userStats: any;
  transactionQuery: any;
  combinedUserTypeData: any[] = [];
  selectedUnit: 'K' | 'L' | 'M' | null = null;

  iconMapping: { [key: string]: string } = {
    'Customer Balance': 'assets/images/dashboard/customer_balance.png',
    'Agent Balance': 'assets/images/dashboard/agent_balance.png',
    'Distributor Balance': 'assets/images/dashboard/distributor_balance.png',
    'Merchant Balance': 'assets/images/dashboard/merchant_balance.png',
    'DSR Balance': 'assets/images/dashboard/dsr_balance.png',
    'PRA Balance': 'assets/images/dashboard/pra_balance.png',
  };

  colorMapping: { [key: string]: string } = {
    'Distributor Balance': 'border-[#4E73DF]',
    'DSR Balance': 'border-teal-500',
    'Agent Balance': 'border-[#37B8CC]',
    'Merchant Balance': 'border-yellow-500',
    'PRA Balance': 'border-red-500',
    'Customer Balance': 'border-[#6F42C1]',
  };

  private balanceLoaded = false;
  private statsLoaded = false;
  private tempBalance: any[] = [];
  private tempStats: any = null;

  constructor(
    public router: Router,
    private dashboardService: DashboardService,
    private alertService: AlertService
  ) {}

  ngOnInit() {
    this.getTotalBalance();
    this.getStats();
  }

  getTotalBalance() {
    this.dashboardService.getTotalBalance().subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          // Define the order of balance types
          const orderPriority = [
            'Distributor Balance',
            'DSR Balance',
            'Agent Balance',
            'Merchant Balance',
            'PRA Balance',
            'Customer Balance',
          ];

          // Sort the data based on the defined order
          this.tempBalance = res.data.sort((a: any, b: any) => {
            return (
              orderPriority.indexOf(a.balanceType) -
              orderPriority.indexOf(b.balanceType)
            );
          });
          this.balanceLoaded = true;
          this.tryCombineData();
        } else {
          this.alertService.showErrorMessage('Failed to load balance');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load balance');
      },
    });
  }

  getStats() {
    this.dashboardService.getUserStatus().subscribe({
      next: (res: any) => {
        if (res.responseCode === 'S100000') {
          this.userStats = res.data;
          this.tempStats = res.data.additionalInfo;
          this.statsLoaded = true;
          this.tryCombineData();
        } else {
          this.alertService.showErrorMessage('Failed to load stats');
        }
      },
      error: () => {
        this.alertService.showErrorMessage('Failed to load stats');
      },
    });
  }

  tryCombineData() {
    if (this.balanceLoaded && this.statsLoaded) {
      // Map balanceType to userType key in stats
      const typeMap: { [key: string]: string } = {
        'Distributor Balance': 'Distributor',
        'DSR Balance': 'Dsr',
        'Agent Balance': 'Agent',
        'Merchant Balance': 'Merchant',
        'PRA Balance': 'Personal Retail A/C',
        'Customer Balance': 'Customer',
      };

      this.combinedUserTypeData = this.tempBalance.map((balance: any) => {
        const stats = this.tempStats[typeMap[balance.balanceType]] || {};
        return {
          ...balance,
          ...stats,
          userType: typeMap[balance.balanceType],
        };
      });
    }
  }

  getIconPath(balanceType: string): string {
    return (
      this.iconMapping[balanceType] ||
      '../../../assets/images/dashboard/default.png'
    );
  }

  getBorderClass(balanceType: string): string {
    return this.colorMapping[balanceType] || 'border-indigo-500';
  }

  numberFormat(value: number): string {
    const valueStr = value.toString();
    // Match integer part and up to 4 decimal places
    const match = valueStr.match(/^(\d+)\.?(\d{0,4})/);
    if (!match) return valueStr;

    const [, integerPart, decimalPart] = match;
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decimalPart
      ? `${formattedInteger}.${decimalPart}`
      : formattedInteger;
  }

  setUnit(unit: 'K' | 'L' | 'M' | null) {
    this.selectedUnit = unit;
  }

  formatBalance(balance: any): string {
    if (_.isNil(balance) || balance === '') {
      return '0.00';
    }
    const numericBalance = _.toNumber(_.replace(balance, /,/g, ''));
    if (_.isNaN(numericBalance)) {
      return '0.00';
    }

    let value = numericBalance;
    let suffix = '';

    switch (this.selectedUnit) {
      case 'K':
        value /= 1000;
        suffix = ' K';
        break;
      case 'L':
        value /= 100000;
        suffix = ' L';
        break;
      case 'M':
        value /= 1000000;
        suffix = ' M';
        break;
    }
    return (
      value.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }) + suffix
    );
  }
}
