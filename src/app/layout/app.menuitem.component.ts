import {
  ChangeDetectorRef,
  Component,
  Host,
  HostBinding,
  Input,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { MenuService } from './app.menu.service';
import { LayoutService } from './service/app.layout.service';

@Component({
    // eslint-disable-next-line @angular-eslint/component-selector
    selector: '[app-menuitem]',
    template: `
    <ng-container>
      <!-- Root Menu Item with Toggle -->
      <div
        *ngIf="root && item.visible !== false"
        class="flex items-center justify-between px-6 py-2 select-none cursor-pointer transition-colors duration-200 text-white hover:text-white hover:bg-[#2674ce4f] rounded-[12px] -ml-4 border-2 border-transparent"
        [ngClass]="{ '!border-[#A6D5FA]': isRootActiveWithoutActiveSubmenu }"
        (click)="toggleRootSubMenu($event)"
      >
        <div class="flex items-center">
          <i [ngClass]="item.icon" class="mr-3 text-sm"></i>
          <span class="font-medium">{{ item.menuName }}</span>
        </div>

        <!-- Arrow Icon -->
        <i
          *ngIf="item.subMenus && item.subMenus.length > 0"
          class="pi transition-all duration-300 ease-in-out"
          [ngClass]="{
            'pi-chevron-right': !active,
            'pi-chevron-down': active
          }"
        ></i>
      </div>

      <!-- Non-root Menu Item (Submenu items) -->
      <a
        *ngIf="!root"
        (click)="itemClick($event)"
        [ngClass]="item.class"
        [routerLink]="!item.subMenus ? item.menuUrl : null"
        [routerLinkActive]="!item.subMenus ? 'active-route' : ''"
        [routerLinkActiveOptions]="
          item.routerLinkActiveOptions || {
            paths: 'exact',
            queryParams: 'ignored',
            matrixParams: 'ignored',
            fragment: 'ignored'
          }
        "
        [fragment]="item.fragment"
        [queryParamsHandling]="item.queryParamsHandling"
        [preserveFragment]="item.preserveFragment"
        [skipLocationChange]="item.skipLocationChange"
        [replaceUrl]="item.replaceUrl"
        [state]="item.state"
        [queryParams]="item.queryParams"
        [attr.target]="item.target"
        class="flex items-center px-6 py-2 text-white hover:text-white transition-colors duration-200 cursor-pointer ml-4"
        tabindex="0"
        pRipple
      >
        <i [ngClass]="item.icon" class="layout-menuitem-icon mr-3 text-sm"></i>
        <span class="layout-menuitem-text text-[14px]">{{
          item.menuName
        }}</span>
        <i
          class="pi pi-fw pi-chevron-down layout-submenu-toggler ml-auto text-xs"
          *ngIf="
            item.subMenus && item.subMenus !== null && item.subMenus.length > 0
          "
        ></i>
      </a>

      <!-- Submenu Container -->
      <ul
        *ngIf="item.subMenus && item.visible !== false"
        [@children]="submenuAnimation"
        class="overflow-hidden"
      >
        <ng-template
          ngFor
          let-child
          let-i="index"
          [ngForOf]="item.subMenus | sort : 'position'"
        >
          <li
            app-menuitem
            [item]="child"
            [index]="i"
            [parentKey]="key"
            [class]="child.badgeClass"
            [root]="false"
          ></li>
        </ng-template>
      </ul>
    </ng-container>
  `,
    animations: [
        trigger('children', [
            state('collapsed', style({
                height: '0px',
                opacity: 0,
                overflow: 'hidden',
            })),
            state('expanded', style({
                height: '*',
                opacity: 1,
                overflow: 'visible',
            })),
            transition('collapsed <=> expanded', [
                animate('300ms cubic-bezier(0.4, 0.0, 0.2, 1)'),
            ]),
        ]),
    ],
    standalone: false
})
export class AppMenuitemComponent implements OnInit, OnDestroy {
  @Input() item: any;
  @Input() index!: number;
  @Input() @HostBinding('class.layout-root-menuitem') root: boolean = false;
  @Input() parentKey!: string;

  active: boolean = false;

  @HostBinding('class.search-mode')
  get searchMode() {
    return this.layoutService.searchActive;
  }

  @HostBinding('class.active-menuitem')
  get activeClass() {
    return this.active && !this.root;
  }

  // New getter for root menu active state logic
  get isRootActiveWithoutActiveSubmenu(): boolean {
    if (!this.root) return false;
    if (this.hasActiveSubmenu()) {
      return false;
    }
    return this.active;
  }

  menuSourceSubscription: Subscription = new Subscription();
  menuResetSubscription: Subscription = new Subscription();
  routerSubscription: Subscription = new Subscription();

  key: string = '';

  constructor(
    public layoutService: LayoutService,
    private cd: ChangeDetectorRef,
    public router: Router,
    private menuService: MenuService
  ) {}

  ngOnInit() {
    this.key = this.parentKey
      ? this.parentKey + '-' + this.index
      : String(this.index);

    this.initializeSubscriptions();

    if (this.item.routerLink) {
      this.updateActiveStateFromRoute();
    }

    // Set initial active state for root items with active submenus
    if (this.root && this.hasActiveSubmenu()) {
      this.active = false;
    }
  }

  private initializeSubscriptions(): void {
    // Menu source subscription
    this.menuSourceSubscription = this.menuService.menuSource$.subscribe(
      (value) => {
        Promise.resolve(null).then(() => {
          if (value.routeEvent) {
            this.active =
              value.key === this.key || value.key.startsWith(this.key + '-');
          } else {
            if (
              value.key !== this.key &&
              !value.key.startsWith(this.key + '-')
            ) {
              this.active = false;
            }
          }
          this.cd.detectChanges();
        });
      }
    );

    // Menu reset subscription
    this.menuResetSubscription = this.menuService.resetSource$.subscribe(() => {
      this.active = false;
      this.cd.detectChanges();
    });

    // Router events subscription - this is crucial for detecting route changes
    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        // Always trigger change detection on route changes to update active states
        this.cd.detectChanges();

        if (this.item.routerLink) {
          this.updateActiveStateFromRoute();
        }
      });
  }

  private hasActiveSubmenu(): boolean {
    if (!this.item.subMenus || this.item.subMenus.length === 0) {
      return false;
    }

    // Check if any submenu has an active route
    return this.item.subMenus.some((submenu: any, index: number) => {
      // Check router active state for both routerLink and menuUrl
      if (submenu.routerLink || submenu.menuUrl) {
        const routeToCheck = submenu.routerLink
          ? submenu.routerLink[0]
          : submenu.menuUrl;
        if (routeToCheck) {
          return this.router.isActive(routeToCheck, {
            paths: 'exact',
            queryParams: 'ignored',
            matrixParams: 'ignored',
            fragment: 'ignored',
          });
        }
      }
      return false;
    });
  }

  updateActiveStateFromRoute(): void {
    if (!this.item.routerLink) return;

    const activeRoute = this.router.isActive(this.item.routerLink[0], {
      paths: 'exact',
      queryParams: 'ignored',
      matrixParams: 'ignored',
      fragment: 'ignored',
    });

    if (activeRoute) {
      this.menuService.onMenuStateChange({ key: this.key, routeEvent: true });
    }
  }

  itemClick(event: Event): void {
    // Avoid processing disabled items
    if (this.item.disabled) {
      event.preventDefault();
      return;
    }

    // Prevent default for items with submenus (non-navigational)
    if (this.item.subMenus && this.item.subMenus.length > 0) {
      event.preventDefault();
      this.active = !this.active;
    }

    // Execute command if present
    if (this.item.command) {
      this.item.command({ originalEvent: event, item: this.item });
    }

    this.menuService.onMenuStateChange({ key: this.key });
    this.cd.detectChanges();
  }

  toggleRootSubMenu(event: Event): void {
    event.stopPropagation();
    event.preventDefault();

    // Reset all other menus when clicking on this one
    this.menuService.onMenuStateChange({ key: this.key });

    this.active = !this.active;
    this.cd.detectChanges();
  }

  get submenuAnimation(): string {
    if (this.layoutService.searchActive) {
      const hasChildren = this.item?.subMenus && this.item.subMenus.length > 0;
      const selfMatch = !!this.item?.isSearchResult;
      return hasChildren || selfMatch ? 'expanded' : 'collapsed';
    }

    return this.root
      ? this.active
        ? 'expanded'
        : 'collapsed'
      : this.active
      ? 'expanded'
      : 'collapsed';
  }

  ngOnDestroy(): void {
    this.menuSourceSubscription?.unsubscribe();
    this.menuResetSubscription?.unsubscribe();
    this.routerSubscription?.unsubscribe();
  }
}
