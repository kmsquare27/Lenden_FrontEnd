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
