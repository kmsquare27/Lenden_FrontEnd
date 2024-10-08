import { MenuService } from './app.menu.service';
import { Component, ElementRef, ViewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { LayoutService } from "./service/app.layout.service";
import { AccountService } from '../auth/account.service';

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html'
})
export class AppTopBarComponent {

    items!: MenuItem[];

    @ViewChild('menubutton') menuButton!: ElementRef;

    @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

    @ViewChild('topbarmenu') menu!: ElementRef;
    user: any;
    homeRoute: any;

    constructor(public layoutService: LayoutService, private accountService: AccountService, private menuService: MenuService) {}

    ngOnInit() {
      this.getProfile();
      this.homeRoute = this.menuService.homeRoute;
    }

    back() {
        window.history.back();
    }

    getProfile() {
        this.accountService.fetch()
          .subscribe({
            next: (res: any) => {
              if (res.data !== null) {
                this.user = res.data;
              }
            }
          })
      }
}
