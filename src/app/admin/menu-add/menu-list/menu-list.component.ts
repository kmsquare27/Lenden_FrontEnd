import { Component, OnInit } from '@angular/core';
import { MenuItem, SubMenuItem } from '../menu-add.model';
import { MenuService } from '../menu.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-menu-list',
  templateUrl: './menu-list.component.html',
  styleUrls: ['./menu-list.component.scss'],
})
export class MenuListComponent implements OnInit {
  menuItems: MenuItem[] = [];
  loading: boolean = true;
  first = 0;
  rows = 10;

  constructor(private menuService: MenuService, private router: Router) {}

  ngOnInit(): void {
    this.loadMenuItems();
  }

  loadMenuItems(): void {
    this.loading = true;
    this.menuService.getMenuList().subscribe({
      next: (response) => {
        this.menuItems = response.data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading menu items:', error);
        this.loading = false;
      },
    });
  }

  viewSubMenuDetails(subMenu: SubMenuItem): void {
    console.log('call for details component');
    this.router.navigate(['admin/menu/details', subMenu.id]);
  }

  next() {
    this.first = this.first + this.rows;
  }

  prev() {
    this.first = this.first - this.rows;
  }

  reset() {
    this.first = 0;
  }

  isLastPage(): boolean {
    return this.menuItems.length <= this.first + this.rows;
  }

  isFirstPage(): boolean {
    return this.first === 0;
  }
}
