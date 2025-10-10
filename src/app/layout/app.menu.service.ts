import { Injectable } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { MenuChangeEvent } from './api/menuchangeevent';

@Injectable({
    providedIn: 'root'
})
export class MenuService {

    private menuSource = new Subject<MenuChangeEvent>();
    private resetSource = new Subject();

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
        // Wait a bit for DOM to be ready, then scroll
        setTimeout(() => {
            this.performScrollToActive();
        }, 200);

        // Also try again after a longer delay for safety
        setTimeout(() => {
            this.performScrollToActive();
        }, 1000);
    }

    private performScrollToActive() {
        // Find active menu item
        const activeElement = document.querySelector('a.active-route') ||
                             document.querySelector('.router-link-active');

        if (activeElement) {
            const sidebar = document.querySelector('.layout-sidebar');
            if (sidebar) {
                const sidebarRect = sidebar.getBoundingClientRect();
                const elementRect = activeElement.getBoundingClientRect();

                // Check if element is visible
                const isVisible = elementRect.top >= sidebarRect.top &&
                                 elementRect.bottom <= sidebarRect.bottom;

                if (!isVisible) {
                    // Calculate scroll position
                    const elementOffsetTop = activeElement.getBoundingClientRect().top -
                                           sidebar.getBoundingClientRect().top +
                                           sidebar.scrollTop;

                    const targetScrollTop = elementOffsetTop - (sidebarRect.height / 2);

                    sidebar.scrollTo({
                        top: Math.max(0, targetScrollTop),
                        behavior: 'smooth'
                    });
                }
            }
        }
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
}
