import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AccountService } from 'src/app/auth/account.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DynamicMenuService } from '../dynamic-menu.service';
import { ActivatedRoute } from '@angular/router';

@Component({
    selector: 'app-dynamic-menu-form',
    templateUrl: './dynamic-menu-form.component.html',
    styleUrls: ['./dynamic-menu-form.component.scss'],
    standalone: false
})
export class DynamicMenuFormComponent {
  menuForm: FormGroup | any;
  categories = [];
  availableSubMenus: any[] = [];
  parentCategories: any[] = [];
  menuDetails: any;
  account: any;
  permissions: any = {
    Y: true,
    N: false,
  };
  menuId: any;

  constructor(
    private fb: FormBuilder,
    private alertService: AlertService,
    private accountService: AccountService,
    private activatedRoute: ActivatedRoute,
    private dynamicMenuService: DynamicMenuService
  ) {}

  ngOnInit() {
    this.menuId = this.activatedRoute.snapshot.params['id'];

    this.initForm();
    this.getMenuDetails();
    // this.getCategories();
    // this.getAccount();
  }

  initForm() {
    this.menuForm = this.fb.group({
      menuLinkId: [null, Validators.required],
      roleId: [null, Validators.required],
      parentId: [null, Validators.required],
      createPermission: [null, Validators.required],
      modifyPermission: [null, Validators.required],
      deletePermission: [null, Validators.required],
      authorizePermission: [null, Validators.required],
      browsePermission: [null, Validators.required],
    });
  }

  getAccount() {
    this.accountService.fetch().subscribe({
      next: (res: any) => {
        this.account = res.data;
        this.getMenuByRole(this.account.role.id);
        this.getAvailableSubmenus(this.account.role.id);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getMenuByRole(roleId: any) {
    this.dynamicMenuService.menuById(roleId).subscribe({
      next: (res: any) => {
        this.availableSubMenus = res.body.data;
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getMenuDetails() {
    this.dynamicMenuService.menuById(this.menuId).subscribe({
      next: (res: any) => {
        this.menuDetails = res.body.data;

        this.menuForm.patchValue(this.menuDetails);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getCategories() {
    this.dynamicMenuService.allCategory().subscribe({
      next: (res: any) => {
        this.categories = res.body.data;
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getAvailableSubmenus(roleId: any, parentId = 0) {
    this.dynamicMenuService.availableSubMenus(parentId, roleId).subscribe({
      next: (res: any) => {
        this.categories = res.body.data;
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  submit() {
    this.dynamicMenuService.update(this.menuForm?.value).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(
          res.body.responseMessage,
          res.body.responseCode
        );
        // this.router.navigate(['/admin', 'merchant-group'])
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }
}
