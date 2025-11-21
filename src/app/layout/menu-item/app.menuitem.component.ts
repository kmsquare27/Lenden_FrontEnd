import { animate, state, style, transition, trigger } from '@angular/animations';
import { ChangeDetectorRef, Component, HostBinding, Input, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

import { MenuService } from '../menu/app.menu.service';
import { LayoutService } from '../service/app.layout.service';

@Component({
  // eslint-disable-next-line @angular-eslint/component-selector
  selector: '[app-menuitem]',
  styles: [
    `
      .active-route-bg.active-route {
        background-color: var(--p-primary-700) !important;
        color: #e3f2fd !important;
        font-weight: 500 !important;
        border-left: 3px solid rgba(166, 213, 250, 0.6);
        box-shadow: 0 1px 3px rgba(166, 213, 250, 0.1);
        border-radius: 0;
      }

      .active-route-bg.active-route .layout-menuitem-icon {
        color: #e3f2fd !important;
      }

      .active-route-bg.active-route .layout-menuitem-text {
        color: #e3f2fd !important;
      }
    `,
  ],
  templateUrl: './app.menuitem.component.html',
  animations: [
    trigger('children', [
      state(
        'collapsed',
        style({
          height: '0px',
          opacity: 0,
          overflow: 'hidden',
        })
      ),
      state(
        'expanded',
        style({
          height: '*',
          opacity: 1,
          overflow: 'visible',
        })
      ),
      transition('collapsed <=> expanded', [animate('300ms cubic-bezier(0.4, 0.0, 0.2, 1)')]),
    ]),
  ],
  standalone: false,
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

  // Root is considered active when itself is active OR any descendant is active
  get rootHasAnyActiveDescendant(): boolean {
    if (!this.root) return false;
    return this.active || this.hasActiveSubmenu();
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
    this.key = this.parentKey ? this.parentKey + '-' + this.index : String(this.index);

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
    this.menuSourceSubscription = this.menuService.menuSource$.subscribe((value) => {
      Promise.resolve(null).then(() => {
        if (value.routeEvent) {
          this.active = value.key === this.key || value.key.startsWith(this.key + '-');
        } else {
          if (value.key !== this.key && !value.key.startsWith(this.key + '-')) {
            this.active = false;
          }
        }
        this.cd.detectChanges();
      });
    });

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
    if (!this.item?.subMenus || this.item.subMenus.length === 0) {
      return false;
    }

    const currentUrl = this.router.url;

    const isNodeActive = (node: any): boolean => {
      // Handle both string and array formats for menuUrl
      let nodeUrl = node?.routerLink || node?.menuUrl;
      if (Array.isArray(nodeUrl)) {
        nodeUrl = nodeUrl[0];
      }

      const selfMatch = !!nodeUrl && typeof nodeUrl === 'string' && nodeUrl !== '#' && currentUrl.startsWith(nodeUrl);
      if (selfMatch) return true;

      if (node?.subMenus && node.subMenus.length) {
        return node.subMenus.some((child: any) => isNodeActive(child));
      }
      return false;
    };

    return this.item.subMenus.some((child: any) => isNodeActive(child));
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
          block: 'center',
        });
        this.hasScrolled = true;
      } else {
        // Retry once if element not found
        requestAnimationFrame(() => {
          const retryElement = document.querySelector('a.active-route');
          if (retryElement && !this.isElementInViewport(retryElement)) {
            retryElement.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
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

  // trackBy for submenu items to improve rendering performance
  trackByChild(index: number, child: any): any {
    return child?.menuId || child?.menuName || child?.position || index;
  }

  // Helper to normalize routerLink - handles both string and array formats
  getRouterLink(item: any): any[] | null {
    const url = item?.menuUrl || item?.routerLink;
    if (!url) return null;

    // If already an array, return as is
    if (Array.isArray(url)) return url;

    // If string, convert to array (ignore '#' placeholders)
    if (typeof url === 'string' && url !== '#') {
      return [url];
    }

    return null;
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

    return this.root ? (this.active ? 'expanded' : 'collapsed') : this.active ? 'expanded' : 'collapsed';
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
