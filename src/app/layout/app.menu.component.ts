import { OnInit } from '@angular/core';
import { Component } from '@angular/core';
import { LayoutService } from './service/app.layout.service';
import { AccountService } from '../auth/account.service';
import { AlertService } from '../shared/services/alert.service';
import { DynamicMenuService } from '../admin/dynamic-menu/dynamic-menu.service';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-menu',
  templateUrl: './app.menu.component.html',
  styles: [
    `
      .search-container {
        padding: 0 1rem;
        margin-bottom: 0.5rem;
        position: sticky;
        top: 0;
        z-index: 100;
        background: inherit;
        margin-left: -0.5rem;
        padding-top: 0.5rem;
        padding-bottom: 0.5rem;
      }

      .search-icon {
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        color: rgba(255, 255, 255, 0.7);
        z-index: 10;
        transition: all 0.3s ease;
        cursor: pointer;
        padding: 0.25rem;
        font-size: 0.875rem;
      }

      .search-input-wrapper {
        position: relative;
        width: 0;
        overflow: hidden;
        transition: width 0.3s ease;
        margin-left: 0;
      }

      .search-input-wrapper.expanded {
        width: 200px;
      }

      .search-input {
        background: rgba(255, 255, 255, 0.1);
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: white;
        padding-left: 2rem;
        padding-right: 1rem;
        height: 2.5rem;
        border-radius: 6px;
        width: 100%;
        box-sizing: border-box;
        font-size: 0.875rem;
      }

      .search-input:enabled:hover {
        border-color: rgba(255, 255, 255, 0.5);
        background: rgba(255, 255, 255, 0.15);
      }

      .search-input:enabled:focus {
        box-shadow: 0 0 0 0.2rem rgba(100, 181, 246, 0.25);
        border-color: #a6d5fa;
        outline: none;
        background: rgba(255, 255, 255, 0.15);
      }

      .search-input::placeholder {
        color: rgba(255, 255, 255, 0.5);
        font-size: 0.875rem;
      }
      .search-input-wrapper.expanded + .search-icon {
        left: 0.3rem;
        opacity: 1;
        pointer-events: none;
        color: rgba(255, 255, 255, 0.7);
      }
      .search-input-wrapper:not(.expanded) + .search-icon {
        left: 0;
        pointer-events: all;
        color: #efefef;
      }

      .search-highlight {
        background-color: rgba(255, 255, 255, 0.05);
        border-left: 3px solid var(--primary-color);
      }
    `,
  ],
})
export class AppMenuComponent implements OnInit {
  model: any[] = [];
  userMenuModel: any = [];

  categories = [];
  menus: any[] = [];
  account: any;
  roleList: any;
  roleId: any;
  isProd: boolean = false;
  filteredMenuItems: any[] | null = null;
  searchQuery: string = '';
  searchExpanded = false;

  constructor(
    public layoutService: LayoutService,
    private alertService: AlertService,
    private accountService: AccountService,
    private dynamicMenuService: DynamicMenuService
  ) {}

  ngOnInit(): void {
    this.isProd = environment.production;
    this.getStaticMenus();
    this.getAssignedMenus();
  }

  getStaticMenus() {
    this.model = [
      {
        menuName: 'Home',
        subMenus: [
          {
            menuName: 'Dashboard',
            icon: 'pi pi-fw pi-home',
            menuUrl: ['/admin'],
          },
          {
            menuName: 'Pending Actions',
            icon: 'uil-cog',
            menuUrl: ['/admin/requests'],
          },
        ],
      },

      {
        menuName: 'Customer',
        subMenus: [
          {
            menuName: 'All Customers',
            icon: 'pi pi-fw pi-users',
            menuUrl: ['/admin/customers'],
          },
          {
            menuName: 'Group',
            icon: 'uil-circle',
            menuUrl: ['/admin/customer-group'],
          },
          // {
          //   menuName: 'Charges and Fees',
          //   icon: 'uil-bill',
          //   subMenus: [
          //     {
          //       menuName: 'Charge and GL Configuration',
          //       icon: 'uil-bill',
          //       menuUrl: ['/admin/charges-and-gl']
          //     },

          //   ]
          // },
          {
            menuName: 'Transaction',
            icon: 'uil-bill',
            subMenus: [
              // {
              //   menuName: 'Charge and GL Configuration',
              //   icon: 'uil-bill',
              //   menuUrl: ['/admin/charges-and-gl']
              // },

              {
                menuName: 'Transaction History',
                icon: 'uil-circle',
                menuUrl: ['/admin/transaction-monitor'],
              },
              {
                menuName: 'Transaction Dashboard',
                icon: 'uil-circle',
                menuUrl: ['/admin/transaction-monitor/dashboard'],
              },
              {
                menuName: 'Limit Configuration',
                icon: 'uil-circle',
                menuUrl: ['/admin/limit'],
              },
              {
                menuName: 'Transaction Categories',
                icon: 'uil-circle',
                menuUrl: ['/admin/transaction-category'],
              },
              {
                menuName: 'Transaction Features',
                icon: 'uil-circle',
                menuUrl: ['/admin/transaction-feature'],
              },
              {
                menuName: 'Config Selectors',
                icon: 'uil-circle',
                menuUrl: ['/admin/transaction-config-selector'],
              },
              {
                menuName: 'Monthly Charge Slab',
                icon: 'uil-circle',
                menuUrl: ['/admin/transaction-monthly-charge-slab'],
              },
              {
                menuName: 'Amount Charge Slab',
                icon: 'uil-circle',
                menuUrl: ['/admin/transaction-amount-charge-slab'],
              },
            ],
          },
          {
            menuName: 'Bank',
            icon: 'uil-moneybag-alt',
            menuUrl: ['/admin/bank'],
          },
          {
            menuName: 'Activity Log',
            icon: 'uil-moneybag-alt',
            menuUrl: ['/admin/customers/activity-log/list'],
          },
        ],
      },
      {
        menuName: 'Merchant',
        subMenus: [
          {
            menuName: 'All Requests',
            icon: 'uil-money-stack',
            menuUrl: ['/admin/merchant/requests'],
          },
          {
            menuName: 'Requests Need Approval',
            icon: 'uil-money-stack',
            menuUrl: ['/admin/merchant/approval-pendings/2'],
          },
          {
            menuName: 'Registered Merchants',
            icon: 'uil-money-stack',
            menuUrl: ['/admin/merchant/registered'],
          },
          {
            menuName: 'Merchant Users',
            icon: 'uil-book-reader',
            menuUrl: ['/admin/merchant-user-management'],
          },
          {
            menuName: 'Group',
            icon: 'uil-circle',
            menuUrl: ['/admin/merchant-group'],
          },
          {
            menuName: 'Rate Card',
            icon: 'uil-circle',
            menuUrl: ['/admin/merchant-rate-card'],
          },
          {
            menuName: 'Settlement',
            icon: 'uil-circle',
            menuUrl: ['/admin/merchant/settlement'],
          },
          {
            menuName: 'Transaction',
            icon: 'uil-bill',
            subMenus: [
              {
                menuName: 'Transaction History',
                icon: 'uil-circle',
                menuUrl: ['/admin/merchant-transaction-monitor'],
              },
              {
                menuName: 'Limit Configuration',
                icon: 'uil-circle',
                menuUrl: ['/admin/merchant-transaction-limit'],
              },
              {
                menuName: 'Transaction Categories',
                icon: 'uil-circle',
                menuUrl: ['/admin/merchant-transaction-category'],
              },
              {
                menuName: 'Transaction Features',
                icon: 'uil-circle',
                menuUrl: ['/admin/merchant-transaction-feature'],
              },
              {
                menuName: 'Config Selectors',
                icon: 'uil-circle',
                menuUrl: ['/admin/merchant-transaction-config-selector'],
              },
              {
                menuName: 'Monthly Charge Slab',
                icon: 'uil-circle',
                menuUrl: ['/admin/merchant-transaction-monthly-charge-slab'],
              },
              {
                menuName: 'Amount Charge Slab',
                icon: 'uil-circle',
                menuUrl: ['/admin/merchant-transaction-amount-charge-slab'],
              },
            ],
          },
        ],
      },

      {
        menuName: 'Billing',
        subMenus: [
          {
            menuName: 'Billing Integrations',
            icon: 'pi pi-fw pi-home',
            menuUrl: ['/admin/billing-integrations'],
          },
          {
            menuName: 'Biller Category',
            icon: 'uil-bill',
            menuUrl: ['/admin/biller-management/category-list'],
          },
          {
            menuName: 'Billers',
            icon: 'uil-bitcoin-circle',
            menuUrl: ['/admin/biller-management/biller-list'],
          },
          // { menuName: 'Dynamic Billing', icon: 'pi pi-fw pi-home', menuUrl: ['/admin/dynamic-billing'] },
        ],
      },
      {
        menuName: 'Settings',
        subMenus: [
          {
            menuName: 'User Management',
            icon: 'uil-users-alt',
            menuUrl: ['/admin/users'],
          },
          {
            menuName: 'Role Management',
            icon: 'uil-circle',
            menuUrl: ['/admin/role'],
          },
          {
            menuName: 'App Settings',
            icon: 'uil-cog',
            menuUrl: ['/admin/app-settings'],
          },
          {
            menuName: '2FA Configuration',
            icon: 'uil-cog',
            menuUrl: ['/admin/tfa-config'],
          },
          {
            menuName: 'Language Settings',
            icon: 'uil-globe',
            menuUrl: ['/admin/language'],
          },
          {
            menuName: 'Terms & Condition',
            icon: 'uil-globe',
            menuUrl: ['/admin/terms-and-condition'],
          },
          // { menuName: 'Notification Template', icon: 'uil-cog', menuUrl: ['/admin/notification-template'] },
          {
            menuName: 'Notification Template',
            icon: 'uil-circle',
            subMenus: [
              {
                menuName: 'General',
                menuUrl: ['/admin/notification-template/type/1'],
              },
              {
                menuName: 'Push',
                menuUrl: ['/admin/notification-template//type/2'],
              },
              {
                menuName: 'Instant',
                menuUrl: ['/admin/notification-template/type/3'],
              },
            ],
          },
          // { menuName: 'Manage Menus', icon: 'uil-cog', menuUrl: ['/admin/menu'] },
        ],
      },
      {
        menuName: 'Reports',
        subMenus: [
          {
            menuName: 'Activity Log',
            icon: 'uil-money-stack',
            menuUrl: ['/admin/activity'],
          },
          {
            menuName: 'Active/Inactive Status',
            icon: 'uil-circle',
            subMenus: [
              {
                menuName: 'Customer',
                menuUrl: ['/admin/report/status/customer'],
              },
              {
                menuName: 'Merchant',
                menuUrl: ['/admin/report/status/merchant'],
              },
            ],
          },
          {
            menuName: 'Reconciliation',
            icon: 'uil-circle',
            subMenus: [
              { menuName: 'TCS', menuUrl: ['/admin/reconciliation/tcs'] },
              {
                menuName: 'Merchant',
                menuUrl: ['/admin/reconciliation/merchant'],
              },
              {
                menuName: 'Bill Payment',
                menuUrl: ['/admin/reconciliation/aggregator'],
              },
            ],
          },
          {
            menuName: 'Settlement',
            icon: 'uil-circle',
            subMenus: [
              { menuName: 'Merchant', menuUrl: ['/admin/settlement/merchant'] },
              {
                menuName: 'Bill Payment',
                menuUrl: ['/admin/settlement/aggregator'],
              },
            ],
          },
          {
            menuName: 'Payout',
            icon: 'uil-circle',
            subMenus: [
              { menuName: 'Merchant', menuUrl: ['/admin/payout/merchant'] },
              {
                menuName: 'Bill Payment',
                menuUrl: ['/admin/payout/aggregator'],
              },
            ],
          },
          {
            menuName: 'Wallet Balance',
            icon: 'uil-circle',
            subMenus: [
              {
                menuName: 'Customer',
                menuUrl: ['/admin/report/balance/customer'],
              },
              // { menuName: 'Merchant', menuUrl: ['/admin/report/status/merchant'] },
            ],
          },
        ],
      },
      {
        menuName: 'Others',
        subMenus: [
          {
            menuName: 'Feedback',
            icon: 'uil-bill',
            subMenus: [
              { menuName: 'Customer', menuUrl: ['/admin/feedback/customer'] },
              { menuName: 'Merchant', menuUrl: ['/admin/feedback/merchant'] },
            ],
          },

          {
            menuName: 'Offer',
            icon: 'uil-money-stack',
            menuUrl: ['/admin/offer'],
          },
          {
            menuName: 'Promotion Banner',
            icon: 'uil-traffic-barrier',
            menuUrl: ['/admin/promotion-banner'],
          },
        ],
      },
      {
        menuName: 'Reports11111111',
        subMenus: [
          {
            menuName: 'Activity Log',
            icon: 'uil-money-stack',
            menuUrl: ['/admin/activity'],
          },
          {
            menuName: 'Active/Inactive Status',
            icon: 'uil-circle',
            subMenus: [
              {
                menuName: 'Customer',
                menuUrl: ['/admin/report/status/customer'],
              },
              {
                menuName: 'Merchant',
                menuUrl: ['/admin/report/status/merchant'],
              },
            ],
          },
          {
            menuName: 'Reconciliation',
            icon: 'uil-circle',
            subMenus: [
              { menuName: 'TCS', menuUrl: ['/admin/reconciliation/tcs'] },
              {
                menuName: 'Merchant',
                menuUrl: ['/admin/reconciliation/merchant'],
              },
              {
                menuName: 'Bill Payment',
                menuUrl: ['/admin/reconciliation/aggregator'],
              },
            ],
          },
          {
            menuName: 'Settlement',
            icon: 'uil-circle',
            subMenus: [
              { menuName: 'Merchant', menuUrl: ['/admin/settlement/merchant'] },
              {
                menuName: 'Bill Payment',
                menuUrl: ['/admin/settlement/aggregator'],
              },
            ],
          },
          {
            menuName: 'Payout',
            icon: 'uil-circle',
            subMenus: [
              { menuName: 'Merchant', menuUrl: ['/admin/payout/merchant'] },
              {
                menuName: 'Bill Payment',
                menuUrl: ['/admin/payout/aggregator'],
              },
            ],
          },
          {
            menuName: 'Wallet Balance',
            icon: 'uil-circle',
            subMenus: [
              {
                menuName: 'Customer',
                menuUrl: ['/admin/report/balance/customer'],
              },
              // { menuName: 'Merchant', menuUrl: ['/admin/report/status/merchant'] },
            ],
          },
        ],
      },
    ];
  }

  // getAssignedMenus() {
  //   const userAssignedMenus: any = localStorage.getItem('userAssignedMenus');
  //   const model = JSON.parse(userAssignedMenus);
  //   this.userMenuModel = [{ subMenus: [...model] }];
  // }

  getAssignedMenus() {
    const userAssignedMenus: any = localStorage.getItem('userAssignedMenus');
    const model = JSON.parse(userAssignedMenus);
    this.userMenuModel = model;
  }
  getUniqueListBy(arr: any, key: any) {
    return [...new Map(arr.map((item: any) => [item[key], item])).values()];
  }

  getAccount() {
    this.accountService.fetch().subscribe({
      next: (res: any) => {
        this.account = res.data;
        const roleIds = this.account.roleList.map((item: any) => item.roleId);
        roleIds.forEach((roleId: any) => {
          this.getMenuByRole(roleId);
        });
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getMenuByRole(roleId: any) {
    this.dynamicMenuService.menuByRole(roleId).subscribe({
      next: (res: any) => {
        this.menus.push(...res.body.data);
        const uniqueList = this.getUniqueListBy(this.menus, 'menuName');
        const sortedMenus = uniqueList.sort(
          (a: any, b: any) => a.position - b.position
        );
        this.userMenuModel = sortedMenus;
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  filterMenuItems() {
    if (!this.searchQuery) {
      this.filteredMenuItems = null;
      this.layoutService.searchActive = false;
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.layoutService.searchActive = true;

    const mapped = this.userMenuModel.map((item: any) => ({
      ...item,
      subMenus: this.filterMenuRecursive(item.subMenus || [], query),
      isSearchResult: item.menuName?.toLowerCase().includes(query),
    }));

    // keep only top-level items that matched or have matched children
    this.filteredMenuItems = mapped.filter(
      (i: any) => i.isSearchResult || (i.subMenus && i.subMenus.length > 0)
    );
  }

  filterMenuRecursive(items: any[], query: string): any[] {
    return items
      .map((item) => {
        const isMatch = (item.menuName || '').toLowerCase().includes(query);
        let filteredSubs: any[] = [];

        if (item.subMenus?.length) {
          filteredSubs = this.filterMenuRecursive(item.subMenus, query);
        }

        if (isMatch || filteredSubs.length) {
          return {
            ...item,
            // if parent matches we keep all its original children; else keep only filtered children
            subMenus: isMatch ? item.subMenus || [] : filteredSubs,
            isSearchResult: isMatch,
          };
        }
        return null;
      })
      .filter(Boolean);
  }
  toggleSearch() {
    this.searchExpanded = !this.searchExpanded;
    if (this.searchExpanded) {
      setTimeout(() => {
        const input = document.querySelector('.search-input');
        if (input) {
          (input as HTMLElement).focus();
        }
      }, 50);
    } else {
      this.clearSearch();
    }
  }

  onSearchBlur() {
    if (!this.searchQuery) {
      this.searchExpanded = false;
      this.clearSearch();
    }
  }

  clearSearch() {
    this.searchQuery = '';
    this.filteredMenuItems = null;
    this.layoutService.searchActive = false;
  }
}
