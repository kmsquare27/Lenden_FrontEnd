import { Component, ElementRef, OnInit } from '@angular/core';
import { LayoutService } from '../service/app.layout.service';

@Component({
  selector: 'app-sidebar',
  templateUrl: './app.sidebar.component.html',
  styleUrls: ['./app.sidebar.component.scss'],
  standalone: false,
})
export class AppSidebarComponent implements OnInit {
  filteredMenuItems: any[] | null = null;
  searchQuery: string = '';
  userMenuModel: any[] = [];

  constructor(public layoutService: LayoutService, public el: ElementRef) {}

  ngOnInit(): void {
    this.loadUserMenuModel();
  }

  loadUserMenuModel(): void {
    const userAssignedMenus: any = localStorage.getItem('userAssignedMenus');
    if (userAssignedMenus) {
      this.userMenuModel = JSON.parse(userAssignedMenus);
    }
  }

  filterMenuItems() {
    if (!this.searchQuery) {
      this.filteredMenuItems = null;
      this.layoutService.searchActive = false;
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.layoutService.searchActive = true;

    const mapped = this.userMenuModel.map((item: any) => ({
      ...item,
      subMenus: this.filterMenuRecursive(item.subMenus || [], query),
      isSearchResult: item.menuName?.toLowerCase().includes(query),
    }));

    // keep only top-level items that matched or have matched children
    this.filteredMenuItems = mapped.filter(
      (i: any) => i.isSearchResult || (i.subMenus && i.subMenus.length > 0)
    );
  }

  private filterMenuRecursive(items: any[], query: string): any[] {
    return items
      .map((item: any) => ({
        ...item,
        subMenus: this.filterMenuRecursive(item.subMenus || [], query),
        isSearchResult: item.menuName?.toLowerCase().includes(query),
      }))
      .filter((i: any) => i.isSearchResult || (i.subMenus && i.subMenus.length > 0));
  }

  clearSearch() {
    this.searchQuery = '';
    this.filteredMenuItems = null;
    this.layoutService.searchActive = false;
  }
}
