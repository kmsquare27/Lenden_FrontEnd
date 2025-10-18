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
import { LayoutService } from '../service/app.layout.service';
import { MenuService } from '../menu/app.menu.service';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[app-menuitem]',
  styles: [`
    .active-route-bg.active-route {
      background-color: rgba(166, 213, 250, 0.15) !important;
      color: #e3f2fd !important;
      font-weight: 500 !important;
      border-left: 3px solid rgba(166, 213, 250, 0.6);
      box-shadow: 0 1px 3px rgba(166, 213, 250, 0.1);
    }

    .active-route-bg.active-route .layout-menuitem-icon {
      color: #e3f2fd !important;
    }

    .active-route-bg.active-route .layout-menuitem-text {
      color: #e3f2fd !important;
    }
  `],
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
        [routerLink]="!item.subMenus ? (item.menuUrl || item.routerLink) : null"
        [routerLinkActive]="!item.subMenus ? 'active-route' : ''"
        [routerLinkActiveOptions]="{
          paths: 'subset',
          queryParams: 'ignored',
          matrixParams: 'ignored',
          fragment: 'ignored'
        }"
        [fragment]="item.fragment"
        [queryParamsHandling]="item.queryParamsHandling"
        [preserveFragment]="item.preserveFragment"
        [skipLocationChange]="item.skipLocationChange"
        [replaceUrl]="item.replaceUrl"
        [state]="item.state"
        [queryParams]="item.queryParams"
        [attr.target]="item.target"
        class="flex items-center mb-1 px-6 py-2 text-white hover:text-white hover:bg-[#2674ce4f] transition-all duration-200 cursor-pointer ml-4 rounded-[8px] mx-2 active-route-bg"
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
  hasScrolled: boolean = false;
  private scrollAnimationId: number | null = null;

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
      this.active = true; // Keep parent menu expanded if it has active submenu
    }

    // Simple initialization - avoid complex logic
    if (this.item.subMenus && this.item.subMenus.length > 0) {
      // Check if any submenu is active and expand if needed
      const hasActiveChild = this.hasActiveSubmenu();
      if (hasActiveChild) {
        this.active = true;
      }
    }

    // Simple scroll trigger for page refresh scenarios
    if (this.root) {
      this.triggerScrollToActive();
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

    // Simplified router events subscription
    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        // Reset scroll flag on route change
        this.hasScrolled = false;

        // Simple expansion check for parent menus
        if (this.item.subMenus && this.item.subMenus.length > 0) {
          const hasActiveChild = this.hasActiveSubmenu();
          if (hasActiveChild && !this.active) {
            this.active = true;
            this.cd.detectChanges();
          }
        }

        // Simple scroll trigger
        if (this.root) {
          this.triggerScrollToActive();
        }
      });
  }

  private hasActiveSubmenu(): boolean {
    if (!this.item.subMenus || this.item.subMenus.length === 0) {
      return false;
    }

    const currentUrl = this.router.url;
    return this.item.subMenus.some((submenu: any) => {
      const routeToCheck = submenu.routerLink ? submenu.routerLink[0] : submenu.menuUrl;
      if (routeToCheck) {
        // Simple URL matching to avoid performance issues
        return currentUrl.startsWith(routeToCheck);
      }
      return false;
    });
  }



  private triggerScrollToActive(): void {
    // Cancel any pending scroll animation
    if (this.scrollAnimationId) {
      cancelAnimationFrame(this.scrollAnimationId);
    }

    // Use requestAnimationFrame for optimal timing
    this.scrollAnimationId = requestAnimationFrame(() => {
      this.scrollToActiveMenuItem();
      this.scrollAnimationId = null;
    });
  }

  private scrollToActiveMenuItem(): void {
    // Simple scroll implementation - only execute once per component
    if (!this.root || this.hasScrolled) return;

    try {
      const activeElement = document.querySelector('a.active-route');
      if (activeElement) {
        // Check if element is already within viewport
        if (this.isElementInViewport(activeElement)) {
          this.hasScrolled = true;
          return;
        }

        activeElement.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
        this.hasScrolled = true;
      } else {
        // Retry once if element not found
        requestAnimationFrame(() => {
          const retryElement = document.querySelector('a.active-route');
          if (retryElement && !this.isElementInViewport(retryElement)) {
            retryElement.scrollIntoView({
              behavior: 'smooth',
              block: 'center'
            });
            this.hasScrolled = true;
          }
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
        rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) &&
        rect.right <= (window.innerWidth || document.documentElement.clientWidth)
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

  private isCurrentRoute(element: HTMLAnchorElement): boolean {
    const href = element.getAttribute('href') || element.getAttribute('routerLink');
    if (!href) return false;

    const currentPath = this.router.url;
    return currentPath === href || currentPath.startsWith(href + '/');
  }

  updateActiveStateFromRoute(): void {
    // Simplified - let Angular's routerLinkActive handle most of the logic
    return;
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







  // Public method to trigger scroll from external components
  public scrollToActive(): void {
    this.scrollToActiveMenuItem();
  }

  ngOnDestroy(): void {
    // Clean up animation frame
    if (this.scrollAnimationId) {
      cancelAnimationFrame(this.scrollAnimationId);
    }

    this.menuSourceSubscription?.unsubscribe();
    this.menuResetSubscription?.unsubscribe();
    this.routerSubscription?.unsubscribe();
  }
}
