import { Component, ElementRef, ViewChild } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { AccountService } from '../../auth/account.service';
import { AuthService } from '../../auth/auth.service';
import { MenuService } from '../menu/app.menu.service';
import { LayoutService } from '../service/app.layout.service';
import { Router } from '@angular/router';

@Component({
    selector: 'app-topbar',
    templateUrl: './app.topbar.component.html',
    standalone: false
})
export class AppTopBarComponent {
  items!: MenuItem[];

  @ViewChild('menubutton') menuButton!: ElementRef;

  @ViewChild('topbarmenubutton') topbarMenuButton!: ElementRef;

  @ViewChild('topbarmenu') menu!: ElementRef;
  user: any;
  homeRoute: any;

  constructor(
    public layoutService: LayoutService,
    private accountService: AccountService,
    private menuService: MenuService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit() {
    // console.log('topbar menu is working');
    this.getProfile();
    this.homeRoute = this.menuService.homeRoute;
    this.items = [
    {
        label: 'Profile',
        icon: 'pi pi-user',
        command: () => {
            this.router.navigate(['/admin/account/me']);
        }
    },
    {
        label: 'Logout',
        icon: 'pi pi-power-off',
        command: () => {
            this.logout();
        }
    },
  ];
  }

  back() {
    window.history.back();
  }

  getProfile() {
    this.user = localStorage.getItem('userInfo');

    if (!this.user) {
      this.accountService.fetch().subscribe({
        next: (res: any) => {
          if (res.data !== null) {
            this.user = res.data;
            localStorage.setItem('userInfo', JSON.stringify(this.user));
          }
        },
      });
      return;
    }

    this.user = JSON.parse(this.user);
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        console.log('User logged out successfully');
      },
      error: (error) => {
        console.error('Logout error:', error);
      },
    });
  }
}
