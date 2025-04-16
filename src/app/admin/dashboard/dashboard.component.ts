import { Component, NgModule, OnInit, HostListener } from '@angular/core';
import { DashboardService } from './dashboard.service';
import {
  CustomerEkycData,
  CustomerByGenderData,
  MerchantEkycData,
  BalanceData,
} from './dashboard.models';
import { Router } from '@angular/router';
import { ICustomerFilter } from './dashboard.models';
import { Chart } from 'chart.js';
import { formatNumber } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  maxFromDate: any = new Date();
  minFromDate: any;
  maxToDate: any = new Date();
  minToDate: any;
  customerEkycStatus: any;
  customerByGenderData: any;
  merchantEkycData: any;
  balanceData: BalanceData[] = [];
  options: any;
  data: any;
  customerEkycStatusChartData: any;
  customerByGenderDataChartData: any;
  merchantEkycDataChartData: any;

  disabled: boolean = true;
  showTimeChart: boolean = false;
  typeStatus: boolean[] = [];
  typeStatusOfAmount: boolean[] = [];

  transactionTypeList: any;
  selectedType: any;
  selectedTypeOfAmount: any;
  res: any = {
    data: [],
  };
  resAmount: any = {
    data: [],
  };
  distinctTransactionType: any;
  res4: any = {
    data: [],
  };

  fromDate: any = new Date();
  toDate: any = new Date();

  queryModel: ICustomerFilter = new ICustomerFilter(0, 10);

  barData: any;
  barOptions: any;
  transactionCountTotal = 0;
  doughnutData: any;
  lineOptions: any;
  lineData: any;
  transactionAmountTotal = 0;
  barDataOfCount: any;
  dataOfAmount: any;
  hourlyTransactionCountLineData: any;
  hourlyTransactionCountOptions: any;

  transactionType: any;
  transactionCount: any;
  transactionCountFlag: any;
  transactionAmount: any;
  transactionAmountFlag: any;
  color: any;
  color1: any;
  colorLength: any;

  array: any;
  array2: any;
  mp: any;
  mp2: any;
  forDatasets: any;

  maxTransactionCount: any;
  maxTransactionCountType: any;
  maxTransactionCountPercentage: any;
  maxTransactionCountColor: any;

  maxTransactionAmount: any;
  maxTransactionAmountType: any;
  maxTransactionAmountPercentage: any;
  maxTransactionAmountColor: any;

  maxCustomerEkycStatusData: string = '';
  maxCustomerEkycStatusDataColor: any;
  maxCustomerByGenderData: string = '';
  maxCustomerByGenderDataColor: any;
  maxMerchantEkycStatusData: string = '';
  maxMerchantEkycStatusDataColor: any;
  userStatus: { activeUsers: number; inactiveUsers: number } = {
    activeUsers: 0,
    inactiveUsers: 0,
  };

  isLarge = window.innerWidth >= 700;
  screenSize = window.innerWidth;
  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.isLarge = window.innerWidth >= 700;
    this.screenSize = window.innerWidth;
  }

  constructor(
    public router: Router,
    private dashboardService: DashboardService
  ) {}

  ngOnInit() {
    this.selectedType = 'All';
    this.selectedTypeOfAmount = 'All';
    this.distinctTransactionType = new Set();
    this.distinctTransactionType.add('All');
    this.res.data = [];
    this.resAmount.data = [];
    this.transactionTypeList = [];

    this.queryModel.endDate = this.formatDate(new Date());
    const endDate = new Date(this.queryModel.endDate);
    const thirtyDays = new Date(endDate);
    thirtyDays.setDate(endDate.getDate() - 30);
    this.queryModel.startDate = this.formatDate(thirtyDays);

    this.color = [
      '#52DC8F',
      '#FE6238',
      '#E7B732',
      '#00B1EB',
      '#800000',
      '#000000',
      '#e6194B',
      '#f58231',
      '#ffe119',
      '#bfef45',
      '#9A6320',
      '#42d4f4',
      '#4363d8',
      '#911eb4',
      '#f032e6',
      '#a9a9a9',
      '#fabed4',
      '#ffd8b1',
      '#fffac68',
      '#aaffc3',
      '#469990',
      '#FABEBE',
      '#FFD700',
      '#F62120',
      '#B5B983',
      '#4E4FCC',
      '#E4A0F4',
      '#000000',
      '#3A8B4E',
      '#FFE135',
      '#FF9912',
      '#2E294E',
    ];
    this.colorLength = this.color.length;
    this.color1 = ['#52DC8F', '#FE6238', '#E7B732', '#E7E7E7'];

    this.getDashBoardData();

    const documentStyle = getComputedStyle(document.documentElement);
    const textColor = documentStyle.getPropertyValue('--text-color');

    this.data = {
      labels: ['A', 'B', 'C'],
      datasets: [
        {
          data: [300, 50, 100],

          backgroundColor: ['#52DC8F', '#FE6238', '#E7B732'],

          hoverBackgroundColor: [
            documentStyle.getPropertyValue('--blue-400'),
            documentStyle.getPropertyValue('--yellow-400'),
            documentStyle.getPropertyValue('--green-400'),
          ],
        },
      ],
    };

    this.options = {
      responsive: true,
      maintainAspectRatio: false,
      // aspectRatio: 0.8,
      layout: {
        padding: {
          left: 0,
          right: 0,
        },
      },
      cutout: '60%',
      plugins: {
        legend: {
          display: false,
          labels: {
            color: textColor,
          },
        },
      },
    };

    //============================================================= bar chart ============================================================

    const textColorSecondary = documentStyle.getPropertyValue(
      '--text-color-secondary'
    );
    const surfaceBorder = documentStyle.getPropertyValue('--surface-border');

    this.barData = {
      labels: ['Q1', 'Q2', 'Q3', 'Q4'],
      datasets: [
        {
          data: [540, 325, 702, 620],
          backgroundColor: ['#52DC8F', '#FE6238', '#E7B732', '#00B1EB'],
          borderColor: [
            'rgb(255, 159, 64)',
            'rgb(75, 192, 192)',
            'rgb(54, 162, 235)',
            'rgb(153, 102, 255)',
          ],
          borderWidth: 1,
        },
      ],
    };
    this.barOptions = {
      responsive: true,
      maintainAspectRatio: false,
      aspectRatio: 0.8,
      layout: {
        padding: {
          left: 0,
          right: 0,
        },
      },
      clip: false,
      plugins: {
        legend: {
          display: false,
          labels: {
            color: textColor,
          },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false,
          },
        },
        x: {
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false,
          },
        },
      },
    };

    // ========================================================== Line charts ===========================================

    //   datasets: [{
    //     label: 'First Dataset',
    //     data: [],
    //     fill: false,
    //     borderColor: documentStyle.getPropertyValue('--blue-500'),
    //     tension: 0
    // },
    // ]

    this.lineData = {
      labels: [],
      datasets: [],
    };

    this.lineOptions = {
      maintainAspectRatio: false,
      aspectRatio: 0.6,
      plugins: {
        legend: {
          labels: {
            color: textColor,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false,
          },
        },
      },
    };

    this.hourlyTransactionCountLineData = {
      labels: [],
      datasets: [],
    };

    this.hourlyTransactionCountOptions = {
      maintainAspectRatio: false,
      aspectRatio: 0.6,
      plugins: {
        legend: {
          labels: {
            color: textColor,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: textColorSecondary,
          },
          grid: {
            color: surfaceBorder,
            drawBorder: false,
          },
        },
      },
    };
  }

  getDashBoardData() {
    this.getLedgerBalanceData();
    this.getCustomerEkycStatusData();
    this.getCustomerByGenderData();
    this.getMerchantEkycStatusData();
    this.getTotalCustomerTransactionHistoryData();
    this.getCustomerHourlyTransactionHistoryData();
    // this.getUserStatus();
  }

  getLedgerBalanceData() {
    this.dashboardService.getLedgerBalance().subscribe({
      next: (res: any) => {
        console.log(res);
        this.balanceData = res.data;
      },
      error: (err: any) => {
        this.router.navigate(['/admin/error/' + err.status]);
      },
    });
  }

  formatNumber(num: any) {
    if (Math.abs(num) >= 1e9) {
      return (num / 1e9).toFixed(1) + 'B';
    } else if (Math.abs(num) >= 1e6) {
      return (num / 1e6).toFixed(1) + 'M';
    } else if (Math.abs(num) >= 1e3) {
      return (num / 1e3).toFixed(1) + 'K';
    } else {
      return num.toString();
    }
  }

  calculatePercentage(total: any, values: any = []) {
    const percentages = values.map((value: any) =>
      ((value / total) * 100).toFixed(2)
    );
    return percentages;
  }

  getCustomerEkycStatusData() {
    this.dashboardService.getCustomerEkycStatus().subscribe({
      next: (res: any) => {
        console.log(res);
        this.customerEkycStatus = res.data;
        const percentage = this.calculatePercentage(
          this.customerEkycStatus.totalCustomer,
          [
            this.customerEkycStatus.basicCustomer,
            this.customerEkycStatus.ekycCompletedCustomer,
          ]
        );
        this.customerEkycStatusChartData = {
          labels: [
            `Basic Customer (${percentage[0]}%)`,
            `Full EKYC (${percentage[1]}%)`,
          ],
          datasets: [
            {
              data: [res.data.basicCustomer, res.data.ekycCompletedCustomer],
              backgroundColor: ['#3eae6f', '#000'],
              hoverBackgroundColor: ['#3eae6f', '#000'],
            },
          ],
        };
        if (res.data.basicCustomer >= res.data.ekycCompletedCustomer) {
          this.maxCustomerEkycStatusData += `Basic Customer ${res.data.basicCustomer} (${percentage[0]}%)`;
          this.maxCustomerEkycStatusDataColor = '#3eae6f';
        } else {
          this.maxCustomerEkycStatusData += `Full EKYC ${res.data.ekycCompletedCustomer} (${percentage[1]}%)`;
          this.maxCustomerEkycStatusDataColor = '#000000';
        }
      },
      error: (err: any) => {
        this.router.navigate(['/admin/error/' + err.status]);
      },
    });
  }

  getCustomerByGenderData() {
    this.dashboardService.getCustomerByGender().subscribe({
      next: (res: any) => {
        console.log(res);
        this.customerByGenderData = res.data;
        const percentage = this.calculatePercentage(
          this.customerByGenderData.ekycCompletedCustomer,
          [
            this.customerByGenderData.maleEkycCompletedCustomer,
            this.customerByGenderData.femaleEkycCompletedCustomer,
          ]
        );
        this.customerByGenderDataChartData = {
          labels: [`Male (${percentage[0]}%)`, `Female (${percentage[1]}%)`],
          datasets: [
            {
              data: [
                res.data.maleEkycCompletedCustomer,
                res.data.femaleEkycCompletedCustomer,
              ],
              backgroundColor: ['#3eae6f', '#000'],
              hoverBackgroundColor: ['#3eae6f', '#000'],
            },
          ],
        };
        if (
          res.data.maleEkycCompletedCustomer >=
          res.data.femaleEkycCompletedCustomer
        ) {
          this.maxCustomerByGenderData += `Male ${res.data.maleEkycCompletedCustomer} (${percentage[0]}%)`;
          this.maxCustomerByGenderDataColor = '#3eae6f';
        } else {
          this.maxCustomerByGenderData += `Female ${res.data.FemaleEkycCompletedCustomer} (${percentage[1]}%)`;
          this.maxCustomerByGenderDataColor = '#000000';
        }
      },
      error: (err: any) => {
        this.router.navigate(['/admin/error/' + err.status]);
      },
    });
  }

  getMerchantEkycStatusData() {
    this.dashboardService.getMerchantEkycStatus().subscribe({
      next: (res: any) => {
        console.log(res);
        this.merchantEkycData = res.data;
        const percentage = this.calculatePercentage(
          this.merchantEkycData.totalMerchant,
          [
            this.merchantEkycData.activeMerchant,
            this.merchantEkycData.firstApproveMerchant,
            this.merchantEkycData.pendingMerchant,
          ]
        );
        this.merchantEkycDataChartData = {
          labels: [
            `Active Merchant (${percentage[0]}%)`,
            `1st Approve (${percentage[1]}%)`,
            `Pending (${percentage[2]}%)`,
          ],
          datasets: [
            {
              data: [
                res.data.activeMerchant,
                res.data.firstApproveMerchant,
                res.data.pendingMerchant,
              ],
              backgroundColor: ['#8b0000', '#e60026', '#787474'],
              hoverBackgroundColor: ['#8b0000', '#e60026', '#787474'],
            },
          ],
        };
        if (
          res.data.activeMerchant >= res.data.firstApproveMerchant &&
          res.data.activeMerchant >= res.data.pendingMerchant
        ) {
          this.maxMerchantEkycStatusData += `Active Merchant ${res.data.activeMerchant} (${percentage[0]}%)`;
          this.maxMerchantEkycStatusDataColor = '#8b0000';
        } else if (
          res.data.firstApproveMerchant >= res.data.activeMerchant &&
          res.data.firstApproveMerchant >= res.data.pendingMerchant
        ) {
          this.maxMerchantEkycStatusData += `1st Approve ${res.data.firstApproveMerchant} (${percentage[1]}%)`;
          this.maxMerchantEkycStatusDataColor = '#e60026';
        } else {
          this.maxMerchantEkycStatusData += `Pending ${res.data.pendingMerchant} (${percentage[2]}%)`;
          this.maxMerchantEkycStatusDataColor = '#787474';
        }
      },
      error: (err: any) => {
        this.router.navigate(['/admin/error/' + err.status]);
      },
    });
  }

  getTotalCustomerTransactionHistoryData() {
    this.dashboardService
      .getTotalCustomerTransactionHistory(this.queryModel)
      .subscribe({
        next: (res2: any) => {
          this.dashboardService
            .getTotalMerchantTransactionHistory(this.queryModel)
            .subscribe({
              next: (res: any) => {
                (this.transactionType = []),
                  (this.transactionCount = []),
                  (this.transactionAmount = []);
                let flag = 1;

                this.mp2 = new Map();

                for (let x of res.data) {
                  this.transactionType.push(x.transactionType);
                  this.mp2[x.transactionType] = flag++;
                  this.transactionCount.push(x.transactionCount);
                  this.transactionAmount.push(x.transactionSum);
                  this.transactionCountTotal += x.transactionCount;
                  this.transactionAmountTotal += x.transactionSum;
                }

                for (let x of res2.data) {
                  if (this.mp2[x.transactionType]) {
                    this.transactionCount[this.mp2[x.transactionType] - 1] +=
                      x.transactionCount;
                    this.transactionAmount[this.mp2[x.transactionType] - 1] +=
                      x.transactionSum;
                  } else {
                    this.transactionType.push(x.transactionType);
                    this.mp2[x.transactionType] = flag++;
                    this.transactionCount.push(x.transactionCount);
                    this.transactionAmount.push(x.transactionSum);
                  }
                  this.transactionCountTotal += x.transactionCount;
                  this.transactionAmountTotal += x.transactionSum;
                }

                this.barData = {
                  labels: [...this.transactionType],
                  datasets: [
                    {
                      data: [...this.transactionCount],
                      backgroundColor: this.color,
                      borderColor: this.color,
                      borderWidth: 1,
                    },
                  ],
                };

                this.transactionType.forEach(() => {
                  this.typeStatus.push(true);
                  this.typeStatusOfAmount.push(true);
                });

                this.transactionCountFlag = [...this.transactionCount];
                this.setData();

                this.barDataOfCount = {
                  labels: [...this.transactionType],
                  datasets: [
                    {
                      data: [...this.transactionAmount],
                      backgroundColor: [
                        '#52DC8F',
                        '#FE6238',
                        '#E7B732',
                        '#00B1EB',
                      ],
                      borderColor: this.color,
                      borderWidth: 1,
                    },
                  ],
                };

                this.transactionAmountFlag = [...this.transactionAmount];
                this.setDataOfAmount();
              },
              error: (err: any) => {
                this.router.navigate(['/admin/error/' + err.status]);
              },
            });
        },
        error: (err: any) => {
          this.router.navigate(['/admin/error/' + err.status]);
        },
      });
  }

  setData() {
    const percentage = this.calculatePercentage(this.transactionCountTotal, [
      ...this.transactionCount,
    ]);
    let maxPosition = 0;
    this.maxTransactionCount = this.transactionCount[0];
    for (let i = 0; i < this.transactionType.length; i++) {
      if (this.transactionCount[i] >= this.maxTransactionCount) {
        maxPosition = i;
        this.maxTransactionCount = this.transactionCount[i];
        this.maxTransactionCountPercentage = percentage[i];
      }
      percentage[i] = `${this.transactionType[i]} (${percentage[i]}%)`;
    }
    this.maxTransactionCountType = this.transactionType[maxPosition];
    this.maxTransactionCountColor = this.color[maxPosition];
    this.data = {
      labels: [...percentage],
      datasets: [
        {
          data: [...this.transactionCount],
          backgroundColor: ['#52DC8F', '#FE6238', '#E7B732', '#00B1EB'],
          hoverBackgroundColor: this.color,
        },
      ],
    };
  }
  setDataOfAmount() {
    const percentage = this.calculatePercentage(this.transactionAmountTotal, [
      ...this.transactionAmount,
    ]);
    let maxPosition = 0;
    this.maxTransactionAmount = this.transactionAmount[0];
    for (let i = 0; i < this.transactionType.length; i++) {
      if (this.transactionAmount[i] >= this.maxTransactionAmount) {
        maxPosition = i;
        this.maxTransactionAmount = this.transactionAmount[i];
        this.maxTransactionAmountPercentage = percentage[i];
      }
      percentage[i] = `${this.transactionType[i]} (${percentage[i]}%)`;
    }
    this.maxTransactionAmountType = this.transactionType[maxPosition];
    this.maxTransactionAmountColor = this.color1[maxPosition];
    this.dataOfAmount = {
      labels: [...percentage],
      datasets: [
        {
          data: [...this.transactionAmount],
          backgroundColor: ['#52DC8F', '#FE6238', '#E7B732', '#E7E7E7'],
          hoverBackgroundColor: this.color,
        },
      ],
    };
  }
  getUserStatus(): void {
    this.dashboardService.getUserStatus().subscribe({
      next: (response: any) => {
        if (response.responseCode === 'S100000') {
          this.userStatus = response.data;
          console.log('User Status:', this.userStatus);
        } else {
          console.error('Error: Unexpected response', response);
        }
      },
      error: (err: any) => {
        this.router.navigate(['/admin/error/' + err.status]);
      },
    });
  }

  getCustomerHourlyTransactionHistoryData() {
    this.fromDate = this.queryModel.startDate;
    this.toDate = this.queryModel.endDate;
    this.dashboardService
      .getCustomerHourlyTransactionHistory(this.queryModel)
      .subscribe({
        next: (res2: any) => {
          this.dashboardService
            .getMerchantHourlyTransactionHistory(this.queryModel)
            .subscribe({
              next: (res3: any) => {
                this.res4.data = [...res3.data, ...res2.data];

                for (let x of this.res4.data) {
                  if (this.selectedType === 'All')
                    this.distinctTransactionType.add(x.transactionType);
                  else if (this.selectedType === x.transactionType)
                    this.distinctTransactionType.add(x.transactionType);
                }
                this.transactionTypeList = [...this.distinctTransactionType];

                this.setCountValueInTimeChart();
                this.setAmountValueInTimeChart();
              },
              error: (err: any) => {
                this.router.navigate(['/admin/error/' + err.status]);
              },
            });
        },
        error: (err: any) => {
          this.router.navigate(['/admin/error/' + err.status]);
        },
      });
  }

  setCountValueInTimeChart() {
    for (let x of this.res4.data) {
      if (this.selectedType === 'All') this.res.data.push(x);
      else if (this.selectedType === x.transactionType) this.res.data.push(x);
    }

    interface Transaction {
      transactionDate: string;
      transactionType: string;
      transactionCount: number;
      transactionSum: number;
    }

    this.res.data.sort((a: Transaction, b: Transaction) => {
      const dateA = new Date(a.transactionDate);
      const dateB = new Date(b.transactionDate);
      return dateA.getTime() - dateB.getTime();
    });

    this.mp = new Map();
    this.lineData = {
      labels: [],
      datasets: [],
    };

    const labelsData = [];
    let index = 1,
      position = 1,
      colorPosition = 0;

    for (let x of this.res.data) {
      if (!this.mp[x.transactionDate]) {
        labelsData.push(x.transactionDate);
        this.mp[x.transactionDate] = index;
        index++;
      }
      if (!this.mp[x.transactionType]) {
        this.lineData.datasets.push({
          label: x.transactionType,
          data: [],
          fill: false,
          borderColor: this.color[colorPosition],
          tension: 0,
        });
        this.mp[x.transactionType] = position;
        position++;
        colorPosition++;
        colorPosition = colorPosition >= this.colorLength ? 0 : colorPosition;
      }
    }

    this.lineData.labels = [...labelsData];

    for (let i = 0; i < position - 1; i++) {
      for (let j = 0; j < index - 1; j++) {
        this.lineData.datasets[i].data[j] = 0;
      }
    }

    for (let x of this.res.data) {
      this.lineData.datasets[this.mp[x.transactionType] - 1].data[
        this.mp[x.transactionDate] - 1
      ] += x.transactionCount;
    }
  }

  setAmountValueInTimeChart() {
    for (let x of this.res4.data) {
      if (this.selectedTypeOfAmount === 'All') this.resAmount.data.push(x);
      else if (this.selectedTypeOfAmount === x.transactionType)
        this.resAmount.data.push(x);
    }

    interface Transaction {
      transactionDate: string;
      transactionType: string;
      transactionCount: number;
      transactionSum: number;
    }

    this.resAmount.data.sort((a: Transaction, b: Transaction) => {
      const dateA = new Date(a.transactionDate);
      const dateB = new Date(b.transactionDate);
      return dateA.getTime() - dateB.getTime();
    });

    this.mp = new Map();
    this.hourlyTransactionCountLineData = {
      labels: [],
      datasets: [],
    };

    const labelsData = [];
    let index = 1,
      position = 1,
      colorPosition = 0;

    for (let x of this.resAmount.data) {
      if (!this.mp[x.transactionDate]) {
        labelsData.push(x.transactionDate);
        this.mp[x.transactionDate] = index;
        index++;
      }
      if (!this.mp[x.transactionType]) {
        this.hourlyTransactionCountLineData.datasets.push({
          label: x.transactionType,
          data: [],
          fill: false,
          borderColor: this.color[colorPosition],
          tension: 0,
        });
        this.mp[x.transactionType] = position;
        position++;
        colorPosition++;
        colorPosition = colorPosition >= this.colorLength ? 0 : colorPosition;
      }
    }
    this.hourlyTransactionCountLineData.labels = [...labelsData];

    for (let i = 0; i < position - 1; i++) {
      for (let j = 0; j < index - 1; j++) {
        this.hourlyTransactionCountLineData.datasets[i].data[j] = 0;
      }
    }
    for (let x of this.resAmount.data) {
      this.hourlyTransactionCountLineData.datasets[
        this.mp[x.transactionType] - 1
      ].data[this.mp[x.transactionDate] - 1] += x.transactionSum;
    }
  }

  onFilter() {
    this.queryModel.startDate = this.formatDate(this.fromDate);
    this.queryModel.endDate = this.formatDate(this.toDate);
    this.transactionCountTotal = 0;
    this.transactionAmountTotal = 0;
    this.transactionCount = [];
    this.transactionType = [];
    this.transactionAmount = [];
    this.disabled = true;
    this.distinctTransactionType = new Set();
    this.distinctTransactionType.add('All');
    this.selectedType = 'All';
    this.selectedTypeOfAmount = 'All';
    this.res.data = [];
    this.resAmount.data = [];
    this.getTotalCustomerTransactionHistoryData();
    this.getCustomerHourlyTransactionHistoryData();
  }
  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = ('0' + (date.getMonth() + 1)).slice(-2);
    const day = ('0' + date.getDate()).slice(-2);
    const hours = ('0' + date.getHours()).slice(-2);
    const minutes = ('0' + date.getMinutes()).slice(-2);
    const seconds = ('0' + date.getSeconds()).slice(-2);
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
  onFill() {
    this.disabled = false;
    this.fromDate = null;
    this.toDate = null;
  }
  toggleTimeChart() {
    this.showTimeChart = !this.showTimeChart;
  }
  countTypeFilter() {
    this.res.data = [];
    this.setCountValueInTimeChart();
  }
  amountTypeFilter() {
    this.resAmount.data = [];
    this.setAmountValueInTimeChart();
  }
  toggleTypeStatus(index: number) {
    this.typeStatus[index] = !this.typeStatus[index];
    this.transactionCount[index] = this.typeStatus[index]
      ? this.transactionCountFlag[index]
      : 0;
    this.setData();
  }
  toggleTypeStatusOfAmount(index: number) {
    this.typeStatusOfAmount[index] = !this.typeStatusOfAmount[index];
    this.transactionAmount[index] = this.typeStatusOfAmount[index]
      ? this.transactionAmountFlag[index]
      : 0;
    this.setDataOfAmount();
  }
}
