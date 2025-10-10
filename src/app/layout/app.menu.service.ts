import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { MenuChangeEvent } from './api/menuchangeevent';

@Injectable({
    providedIn: 'root'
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
            const activeElement = document.querySelector('a.active-route') ||
                                 document.querySelector('.router-link-active');

            if (activeElement) {
                // Use native scrollIntoView for better performance and browser optimization
                if (this.isElementInViewport(activeElement)) {
                    return; // Skip scrolling if already visible
                }

                activeElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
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

    get homeRoute() {
        const userAssignedMenus: any = localStorage.getItem('userAssignedMenus');
        const menus = JSON.parse(userAssignedMenus);
        const sortedMenus = menus.sort(function(a: any, b: any) {
          return a.position - b.position;
        });
        console.log('sortedMenus');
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
}
