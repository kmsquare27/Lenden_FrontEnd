import { Component, OnInit } from '@angular/core';
import { UssdMenuService } from '../ussd-menu.service';

@Component({
    selector: 'app-menu-list',
    templateUrl: './menu-list.component.html',
    styleUrls: ['./menu-list.component.scss'],
    standalone: false
})
export class MenuListComponent {
  menuList: any = [];
  constructor(private ussdMenuService: UssdMenuService) {}

  ngOnInit() {
    this.getMenus();
  }

  getMenus() {
    this.ussdMenuService.getMenus().subscribe((data) => {
      this.menuList = data;
    });
  }
}
