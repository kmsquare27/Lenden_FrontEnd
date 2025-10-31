import { OnInit, OnDestroy, Input } from '@angular/core';
import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { MenuService } from './app.menu.service';
import { environment } from 'src/environments/environment';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { DynamicMenuService } from 'src/app/admin/dynamic-menu/dynamic-menu.service';
import { AccountService } from 'src/app/auth/account.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LayoutService } from '../service/app.layout.service';

@Component({
    selector: 'app-menu',
    templateUrl: './app.menu.component.html',
    styleUrls: ['./app.menu.component.scss'],
    standalone: false
})
export class AppMenuComponent implements OnInit, OnDestroy {
  model: any[] = [];
  userMenuModel: any = [];

  categories = [];
  menus: any[] = [];
  account: any;
  roleList: any;
  roleId: any;
  isProd: boolean = false;
  @Input() filteredMenuItems: any[] | null = null;
  searchQuery: string = '';

  private routerSubscription: Subscription = new Subscription();
  private scrollAnimationId: number | null = null;

  constructor(
    public layoutService: LayoutService,
    private alertService: AlertService,
    private accountService: AccountService,
    private dynamicMenuService: DynamicMenuService,
    private router: Router,
    private menuService: MenuService
  ) {}

  ngOnInit(): void {
    this.isProd = environment.production;
    this.getStaticMenus();
    this.getAssignedMenus();

    // Subscribe to router events to trigger scroll on navigation
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        // Trigger scroll to active menu item after route change
        this.triggerScrollToActive();
      });

    // Also trigger scroll on component initialization (handles page refresh)
    this.triggerScrollToActive();
  }

  private triggerScrollToActive(): void {
    // Cancel any pending scroll animation
    if (this.scrollAnimationId) {
      cancelAnimationFrame(this.scrollAnimationId);
    }

    // Use requestAnimationFrame for optimal timing
    this.scrollAnimationId = requestAnimationFrame(() => {
      this.menuService.scrollToActiveItem();
      this.scrollAnimationId = null;
    });
  }

  ngOnDestroy(): void {
    // Clean up animation frame
    if (this.scrollAnimationId) {
      cancelAnimationFrame(this.scrollAnimationId);
    }
    this.routerSubscription?.unsubscribe();
  }

  getStaticMenus() {
    this.model = this.menuService.getStaticMenus();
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
            subMenus: isMatch ? item.subMenus : filteredSubs,
            isSearchResult: isMatch,
          };
        }
        return null;
      })
      .filter(Boolean);
  }

}
