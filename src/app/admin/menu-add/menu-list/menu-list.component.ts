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

  showSubMenuDialog = false;
  showMainMenuDialog = false;
  selectedSubMenu: SubMenuItem | null = null;
  selectedMainMenu: MenuItem | null = null;
  mainMenus: MenuItem[] = [];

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
  editSubMenu(subMenu: SubMenuItem, mainMenu: MenuItem): void {
    // Initialize selectedSubMenu with subMenu data and parent main menu's ID

    console.log('subMenu', subMenu);
    console.log('mainMenu', mainMenu);
    this.selectedSubMenu = {
      ...subMenu,
      newCategoryId: mainMenu.id, // Or subMenu.categoryId if available
    };
    this.loadMainMenusForDropdown();
    this.showSubMenuDialog = true;
  }

  editMainMenu(menuItem: MenuItem): void {
    this.selectedMainMenu = { ...menuItem };
    this.showMainMenuDialog = true;
  }

  updateSubMenu(): void {
    if (this.selectedSubMenu) {
      console.log('selectedSubMenu', this.selectedSubMenu);

      console.log('selectedMainMenu', this.selectedMainMenu);

      // this.menuService
      //   .updateSubMenu({
      //     id: this.selectedSubMenu.id,
      //     body: {
      //       menuName: this.selectedSubMenu.menuName,
      //       menuUrl: this.selectedSubMenu.menuUrl,
      //       newCategoryId: this.selectedSubMenu.newCategoryId,
      //       position: this.selectedSubMenu.position,
      //       icon: this.selectedSubMenu.icon,
      //       isActive: this.selectedSubMenu.isActive,
      //     },
      //   })
      //   .subscribe({
      //     next: () => {
      //       this.showSubMenuDialog = false;
      //       this.loadMenuItems();
      //     },
      //     error: (error) => console.error('Update failed', error),
      //   });
    }
  }

  updateMainMenu(): void {
    if (this.selectedMainMenu) {
      this.menuService
        .updateMainMenu({
          id: this.selectedMainMenu.categoryId!,
          body: {
            name: this.selectedMainMenu.menuName,
            position: this.selectedMainMenu.position,
            isActive: this.selectedMainMenu.isActive,
            icon: this.selectedMainMenu.icon,
          },
        })
        .subscribe({
          next: () => {
            this.showMainMenuDialog = false;
            this.loadMenuItems();
          },
          error: (error) => console.error('Update failed', error),
        });
    }
  }

  private loadMainMenusForDropdown(): void {
    this.menuService.getMenuList().subscribe({
      next: (response) => (this.mainMenus = response.data),
      error: (error) => console.error('Error loading main menus', error),
    });
  }

  navigateToAddMainMenu() {
    this.router.navigate(['admin/menu/add']);
  }

  navigateToAddSubMenu() {
    this.router.navigate(['admin/menu/add/sub-menu']);
  }

  navigateToApiPermission() {
    this.router.navigate(['admin/menu/add/api-permission']);
  }
}
