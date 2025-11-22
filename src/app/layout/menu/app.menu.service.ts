import { Injectable, OnDestroy } from '@angular/core';
import { Subject } from 'rxjs';
import { MenuChangeEvent } from './menuchangeevent';

@Injectable({
  providedIn: 'root',
})
export class MenuService implements OnDestroy {
  private menuSource = new Subject<MenuChangeEvent>();
  private resetSource = new Subject();
  private scrollAnimationId: number | null = null;

  menuSource$ = this.menuSource.asObservable();
  resetSource$ = this.resetSource.asObservable();

  onMenuStateChange(event: MenuChangeEvent) {
    this.menuSource.next(event);
  }

  reset() {
    this.resetSource.next(true);
  }

  // Method to trigger scroll to active menu item
  scrollToActiveItem() {
    // Cancel any pending scroll animation to prevent memory leaks
    if (this.scrollAnimationId) {
      cancelAnimationFrame(this.scrollAnimationId);
    }

    // Use requestAnimationFrame for optimal timing
    this.scrollAnimationId = requestAnimationFrame(() => {
      this.performScrollToActive();
      this.scrollAnimationId = null; // Clear reference after execution
    });
  }

  private performScrollToActive() {
    try {
      // Find active menu item
      const activeElement =
        document.querySelector('a.active-route') ||
        document.querySelector('.router-link-active');

      if (activeElement) {
        // Use native scrollIntoView for better performance and browser optimization
        if (this.isElementInViewport(activeElement)) {
          return; // Skip scrolling if already visible
        }

        activeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    } catch (error) {
      console.warn('Error during scroll to active menu item:', error);
    }
  }

  private isElementInViewport(element: Element): boolean {
    const rect = element.getBoundingClientRect();
    const sidebarContainer = document.querySelector('.layout-sidebar');

    if (!sidebarContainer) {
      // Fallback to window viewport if sidebar not found
      return (
        rect.top >= 0 &&
        rect.left >= 0 &&
        rect.bottom <=
          (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <=
          (window.innerWidth || document.documentElement.clientWidth)
      );
    }

    const containerRect = sidebarContainer.getBoundingClientRect();

    return (
      rect.top >= containerRect.top &&
      rect.left >= containerRect.left &&
      rect.bottom <= containerRect.bottom &&
      rect.right <= containerRect.right
    );
  }

  get homeRoute() {
    const userAssignedMenus: any = localStorage.getItem('userAssignedMenus');
    const menus = JSON.parse(userAssignedMenus);
    const sortedMenus = menus.sort(function (a: any, b: any) {
      return a.position - b.position;
    });
    
    const subMenus = sortedMenus[0].subMenus.sort((a: any, b: any) => {
      return a.position - b.position;
    });
    const home = subMenus[0].menuUrl;
    return home;
  }

  // Cleanup method to prevent memory leaks
  private cleanup(): void {
    if (this.scrollAnimationId) {
      cancelAnimationFrame(this.scrollAnimationId);
      this.scrollAnimationId = null;
    }
  }

  ngOnDestroy(): void {
    this.cleanup();
    this.menuSource.complete();
    this.resetSource.complete();
  }

  getStaticMenus() {
    return [
      {
        menuName: 'Home',
        subMenus: [
          {
            menuName: 'Dashboard',
            icon: 'pi pi-fw pi-home',
            menuUrl: ['/admin/dashboard'],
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
}
