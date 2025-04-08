import { Component, OnInit } from '@angular/core'; // Import OnInit
import { MenuService } from '../menu.service';
import { MenuResponse, MenuItem, Menu } from '../menu-add.model';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-sub-menu-add',
  templateUrl: './sub-menu-add.component.html',
  styleUrls: ['./sub-menu-add.component.scss'],
})
export class SubMenuAddComponent implements OnInit {
  menuForm: FormGroup;
  MainMenu: MenuResponse | undefined;
  menuItems: MenuItem[] = [];

  constructor(
    private menuService: MenuService,
    private fb: FormBuilder,
    private alertService: AlertService
  ) {
    this.menuForm = this.fb.group({
      name: ['', Validators.required],
      position: [1, [Validators.required, Validators.min(1)]],
      menuUrl: ['', Validators.required],
      isActive: [true, Validators.required],
      icon: ['', Validators.required],
      menuCategoryId: [null, Validators.required], // Dropdown field for menuCategoryId
    });
  }

  ngOnInit(): void {
    this.loadMainMenu();
  }

  loadMainMenu() {
    this.menuService.getMenu().subscribe(
      (response: MenuResponse) => {
        this.MainMenu = response;
        if (this.MainMenu?.data) {
          this.menuItems = this.MainMenu.data; // Assign menu items to dropdown
        }
        console.log('Main menu loaded:', this.MainMenu);
      },
      (error) => {
        console.error('Error fetching main menu:', error);
      }
    );
  }

  onSubmit(): void {
    if (this.menuForm.invalid) {
      console.error('Form is not valid');
      return;
    }

    const formData: Menu = this.menuForm.value;

    this.menuService.createSubMenu(formData).subscribe({
      next: (response: MenuResponse) => {
        this.alertService.showCommonAlertMessage(
          response.responseMessage,
          response.responseCode
        );
        this.menuForm.reset({
          position: 0,
          isActive: true,
        });
      },
      error: (error) => {
        console.error('Error creating menu:', error);
        this.alertService.showCommonAlertMessage(
          'Error creating menu. Please try again.',
          '500'
        );
      },
    });
  }
}
