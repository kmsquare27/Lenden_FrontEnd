import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MenuService } from '../menu.service';

@Component({
  selector: 'app-menudetails',
  templateUrl: './menudetails.component.html',
  styleUrls: ['./menudetails.component.scss'],
})
export class MenudetailsComponent implements OnInit {
  subMenuDetails: any;
  loading: boolean = true;

  constructor(
    private route: ActivatedRoute,
    private menuService: MenuService
  ) {}

  ngOnInit(): void {
    const subMenuId = this.route.snapshot.paramMap.get('id');
    if (subMenuId) {
      this.loadSubMenuDetails(+subMenuId);
    }
  }

  loadSubMenuDetails(id: number): void {
    this.loading = true;
    this.menuService.getSubMenuDetails(id).subscribe({
      next: (response) => {
        this.subMenuDetails = response.data; // Assign the data array
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading submenu details:', error);
        this.loading = false;
      },
    });
  }
  formatKey(key: string): string {
    // Convert camelCase to spaced words and handle abbreviations
    let formatted = key.replace(/([A-Z])/g, ' $1');
    formatted = formatted.charAt(0).toUpperCase() + formatted.slice(1);
    formatted = formatted
      .replace(/Api/g, 'API')
      .replace(/Url/g, 'URL')
      .replace(/Id/g, 'ID');
    return formatted;
  }

  objectKeys(obj: any): string[] {
    return obj ? Object.keys(obj) : [];
  }
}
