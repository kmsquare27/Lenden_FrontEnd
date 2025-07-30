import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MenuService } from '../menu.service';
import { MenuResponse, MenuItem } from '../menu-add.model';
import { AlertService } from 'src/app/shared/services/alert.service';

@Component({
  selector: 'app-api-permission-add',
  templateUrl: './api-permission-add.component.html',
  styleUrls: ['./api-permission-add.component.scss'],
})
export class ApiPermissionAddComponent implements OnInit {
  apiPermissionForm: FormGroup;
  mainMenus: MenuItem[] = [];
  filteredMenuLinks: any[] = [];
  permissionTypes = [
    { label: 'BROWSE', value: 'BROWSE' },
    { label: 'AUTHORISE', value: 'AUTHORISE' },
    { label: 'EDIT', value: 'EDIT' },
    { label: 'DELETE', value: 'DELETE' },
    { label: 'CREATE', value: 'CREATE' },
  ];
  apiTypes = [
    { label: 'GET', value: 1 },
    { label: 'POST', value: 2 },
    { label: 'PUT', value: 3 },
    { label: 'DELETE', value: 4 },
  ];

  // Custom validator to check for spaces in API URL
  private noSpacesValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) {
      return null;
    }
    return control.value.includes(' ') ? { containsSpaces: true } : null;
  }

  constructor(
    private menuService: MenuService,
    private fb: FormBuilder,
    private alertService: AlertService
  ) {
    this.apiPermissionForm = this.fb.group({
      mainMenuId: [null, Validators.required],
      apiType: [1, Validators.required],
      permission: ['', Validators.required],
      apiUrl: ['', [Validators.required, this.noSpacesValidator.bind(this)]],
      menuLinkId: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadMainMenus();
  }

  loadMainMenus() {
    this.menuService.getMenu().subscribe(
      (response: MenuResponse) => {
        if (response?.data) {
          this.mainMenus = response.data;
        }
        console.log('Main menus loaded:', this.mainMenus);
      },
      (error) => {
        console.error('Error fetching main menus:', error);
        this.alertService.showCommonAlertMessage(
          'Error loading main menus. Please try again.',
          '500'
        );
      }
    );
  }

  onMainMenuChange(event: any) {
    const mainMenuId = event.target.value;
    if (mainMenuId) {
      this.loadMenuLinks(mainMenuId);
      // Reset menuLinkId when main menu changes
      this.apiPermissionForm.patchValue({ menuLinkId: null });
    } else {
      this.filteredMenuLinks = [];
    }
  }

  loadMenuLinks(mainMenuId: number) {
    this.menuService.getMenuLinkId(mainMenuId).subscribe(
      (response: any) => {
        if (response?.data) {
          this.filteredMenuLinks = response.data;
        }
        console.log('Menu links loaded:', this.filteredMenuLinks);
      },
      (error) => {
        console.error('Error fetching menu links:', error);
        this.alertService.showCommonAlertMessage(
          'Error loading menu links. Please try again.',
          '500'
        );
      }
    );
  }

  onApiUrlInput(event: any): void {
    const input = event.target;
    const valueWithoutSpaces = input.value.replace(/\s/g, '');
    if (input.value !== valueWithoutSpaces) {
      this.apiPermissionForm.patchValue({ apiUrl: valueWithoutSpaces });
      // Trigger validation after removing spaces
      this.apiPermissionForm.get('apiUrl')?.updateValueAndValidity();
    }
  }

  onApiUrlBlur(event: any): void {
    const input = event.target;
    const valueWithoutSpaces = input.value.replace(/\s/g, '');
    if (input.value !== valueWithoutSpaces) {
      this.apiPermissionForm.patchValue({ apiUrl: valueWithoutSpaces });
      // Trigger validation after removing spaces
      this.apiPermissionForm.get('apiUrl')?.updateValueAndValidity();
    }
  }

  onSubmit(): void {
    if (this.apiPermissionForm.invalid) {
      console.error('Form is not valid');
      return;
    }

    const formData = this.apiPermissionForm.value;
    // Remove mainMenuId from the submission data and convert menuLinkId to number
    const { mainMenuId, ...submitData } = formData;
    submitData.menuLinkId = Number(submitData.menuLinkId);
    console.log('Submitting form data:', submitData);

    this.menuService.createApiPermission(submitData).subscribe({
      next: (response) => {
        this.alertService.showCommonAlertMessage(
          response.responseMessage,
          response.responseCode
        );
        this.apiPermissionForm.reset({
          apiType: 1,
        });
      },
      error: (error) => {
        console.error('Error creating API permission:', error);
        this.alertService.showCommonAlertMessage(
          'Error creating API permission. Please try again.',
          '500'
        );
      },
    });
  }
}
