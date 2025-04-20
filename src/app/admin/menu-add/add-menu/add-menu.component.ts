import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MenuService } from '../menu.service';
import { Menu } from '../menu-add.model';
import { AlertService } from 'src/app/shared/services/alert.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { MenuResponse } from '../menu-add.model';

@Component({
  selector: 'app-add-menu',
  templateUrl: './add-menu.component.html',
  styleUrls: ['./add-menu.component.scss'],
})
export class AddMenuComponent {
  menuForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private menuService: MenuService,
    private alertService: AlertService
  ) {
    this.menuForm = this.fb.group({
      name: ['', Validators.required],
      position: [0, [Validators.required, Validators.min(0)]],
      isActive: [true],
      icon: ['', Validators.required],
    });
  }

  onSubmit(): void {
    if (this.menuForm.invalid) {
      return;
    }

    const formData: Menu = this.menuForm.value;

    this.menuService.createMenu(formData).subscribe({
      next: (response) => this.handleSuccess(response),
      error: (error) => this.handleError(error),
    });
  }

  private handleSuccess(response: MenuResponse): void {
    this.alertService.showCommonAlertMessage(
      response.responseMessage,
      response.responseCode
    );
    this.menuForm.reset({
      position: 0,
      isActive: true,
    });
  }

  private handleError(error: any): void {
    console.error('Error creating menu:', error);
    this.alertService.showCommonAlertMessage(
      'Error creating menu. Please try again.'
    );
  }
}
