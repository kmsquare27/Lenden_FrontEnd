import { HttpResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { finalize, Observable } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';

import { DynamicMenuService } from '../../dynamic-menu/dynamic-menu.service';
import { IRole, NewRole } from '../role.model';
import { RoleService } from '../role.service';
import { TempRequestService } from './../../../core/services/temp-request.service';

type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<Omit<T, 'id'>> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IRole for edit and NewRoleFormGroupInput for create.
 */
type RoleFormGroupInput = IRole | PartialWithRequiredKeyOf<NewRole>;

type RoleFormDefaults = Pick<NewRole, 'id'>;

type RoleFormGroupContent = {
  roleName: FormControl<IRole['roleName']>;
  isAdmin: FormControl<IRole['isAdmin']>;
};

export type RoleFormGroup = FormGroup<RoleFormGroupContent>;

@Component({
  selector: 'app-role-form',
  templateUrl: './role-form.component.html',
  styleUrls: ['./role-form.component.scss'],
  standalone: false,
})
export class RoleFormComponent implements OnInit {
  editForm: RoleFormGroup = this.createRoleFormGroup();

  roleForm: FormGroup | null = null;
  role: any = null;
  isSaving = false;
  isEditMode = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  menus: any[] = [];
  originalMenus: any[] = [];

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    protected messageService: MessageService,
    protected alertService: AlertService,
    private roleService: RoleService,
    private tempRequestService: TempRequestService,
    private dynamicMenuService: DynamicMenuService
  ) {}

  ngOnInit(): void {
    const roleId = this.activatedRoute.snapshot.params['id'] || null;

    // Set edit mode first to prevent title flickering
    if (roleId !== null) {
      this.isEditMode = true;
      this.getDetails(roleId);
      this.loadMenuPermissions(roleId);
    } else {
      this.loadAllMenus();
    }
  }
  // loadMenuPermissions(roleId: string): void {
  //   this.dynamicMenuService.menuByRole(roleId).subscribe({
  //     next: (res) => {
  //       this.menus = res.body.data.sort(
  //         (a: any, b: any) => a.position - b.position
  //       );
  //       this.originalMenus = JSON.parse(JSON.stringify(this.menus));
  //     },
  //     error: (err) => {},
  //   });
  // }

  loadMenuPermissions(roleId: string): void {
    this.dynamicMenuService.menuByRole(roleId).subscribe({
      next: (res) => {
        this.menus = res.body.data.map((menu: any) => ({
          ...menu,
          subMenus: menu.subMenus.map((sub: any) => ({
            ...sub,
            browsePermission: sub.browsePermission === 'Y',
            createPermission: sub.createPermission === 'Y',
            modifyPermission: sub.modifyPermission === 'Y',
            deletePermission: sub.deletePermission === 'Y',
          })),
        }));
        this.originalMenus = JSON.parse(JSON.stringify(this.menus));
      },
      error: (err) => {
        console.error('Error loading menu permissions:', err);
      },
    });
  }

  loadAllMenus(): void {
    this.dynamicMenuService.all().subscribe({
      next: (res) => {
        this.menus = res.data.map((menu: any) => ({
          ...menu,
          subMenus: menu.subMenus.map((sub: any) => ({
            ...sub,
            browsePermission: sub.browsePermission === null ? null : false,
            createPermission: sub.createPermission === null ? null : false,
            modifyPermission: sub.modifyPermission === null ? null : false,
            deletePermission: sub.deletePermission === null ? null : false,
          })),
        }));
        this.originalMenus = JSON.parse(JSON.stringify(this.menus));
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage('Failed to load menus. Please try again later.', 'E100000');
        console.error('Error loading menus:', err);
      },
    });
  }

  getDetails(id: string | any): void {
    this.roleService.find(id).subscribe({
      next: (res: any) => {
        this.role = res.body.data;

        this.updateForm(this.role as any);
      },
      error: (err) => {
        console.error('Error loading role details:', err);
        this.alertService.showCommonAlertMessage('Failed to load role details. Please try again later.', 'E100000');
      },
    });
  }

  createRoleFormGroup(role: RoleFormGroupInput = { id: null, isAdmin: true }): RoleFormGroup {
    const roleRawValue = {
      ...this.getFormDefaults(),
      ...role,
    };
    return new FormGroup<RoleFormGroupContent>({
      roleName: new FormControl(roleRawValue.roleName || '', {
        validators: [
          Validators.required,
          Validators.pattern(/^(\s+\S+\s*)*(?!\s).*$/),
          Validators.maxLength(50),
          Validators.minLength(3),
        ],
      }),
      isAdmin: new FormControl(roleRawValue.isAdmin),
    });
  }

  get roleFormControls() {
    return this.roleForm?.controls;
  }

  loadData() {
    this.previousData = {
      name: this.role?.name,
      isAdmin: this.role?.isAdmin,
    };

    this.updatedData = {
      roleName: this.editForm?.value.roleName,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  collectMenuPermissions(): any[] {
    const permissions: any[] = [];

    this.menus.forEach((menu, menuIndex) => {
      menu.subMenus.forEach((subMenu: any, subMenuIndex: number) => {
        const originalSubMenu = this.originalMenus[menuIndex]?.subMenus[subMenuIndex];
        const hasChanges =
          subMenu.browsePermission !== originalSubMenu?.browsePermission ||
          subMenu.createPermission !== originalSubMenu?.createPermission ||
          subMenu.modifyPermission !== originalSubMenu?.modifyPermission ||
          subMenu.deletePermission !== originalSubMenu?.deletePermission;

        if (hasChanges) {
          // eslint-disable-next-line @typescript-eslint/no-unused-vars
          const { roleId, ...filteredSubMenu } = subMenu;
          permissions.push({
            ...filteredSubMenu,
            roleId: null,
            menuLinkId: subMenu.menuLinkId,
            browsePermission: subMenu.browsePermission === null ? null : subMenu.browsePermission ? 'Y' : 'N',
            createPermission: subMenu.createPermission === null ? null : subMenu.createPermission ? 'Y' : 'N',
            modifyPermission: subMenu.modifyPermission === null ? null : subMenu.modifyPermission ? 'Y' : 'N',
            deletePermission: subMenu.deletePermission === null ? null : subMenu.deletePermission ? 'Y' : 'N',
          });
        }
      });
    });

    return permissions;
  }

  submit(): void {
    this.loadData();

    const role = this.getRole(this.editForm);
    const menuPermissions = this.collectMenuPermissions();

    const payload = {
      ...role,
      menuPermissions,
    };

    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);

      if (this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(this.roleService.update(payload, this.displayData, this.remarksDetails));
      } else {
        this.alertService.showCommonAlertMessage("You haven't made any changes");
      }
    } else {
      this.remarksDetails = 'New data has been created';
      this.displayData = JSON.stringify(payload);
      this.subscribeToSaveResponse(this.roleService.create(payload, this.displayData, this.remarksDetails));
    }
  }

  getRole(form: RoleFormGroup): IRole | NewRole {
    return form.getRawValue() as IRole | NewRole;
  }

  protected subscribeToSaveResponse(result: Observable<HttpResponse<any>>): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: (res: any) => this.onSaveSuccess(res.body.responseMessage, res.body.responseCode),
      error: (err) => this.onSaveError(err.error.responseMessage, err.error.responseCode),
    });
  }

  protected onSaveSuccess(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
    this.previousState();
  }

  protected onSaveError(message: string, code: string): void {
    this.alertService.showCommonAlertMessage(message, code);
  }

  protected onSaveFinalize(): void {
    this.isSaving = false;
  }

  resetForm(form: RoleFormGroup, role: RoleFormGroupInput): void {
    const roleRawValue = { ...this.getFormDefaults(), ...role };
    form.reset({
      ...roleRawValue,
      id: { value: roleRawValue.id, disabled: true },
    } as any);
  }

  private getFormDefaults(): RoleFormDefaults {
    return {
      id: null,
    };
  }

  protected updateForm(role: IRole): void {
    this.role = role;
    // Map API response 'name' to form field 'roleName'
    const formData = {
      ...role,
      roleName: role.name || role.roleName,
    };
    this.resetForm(this.editForm, formData);
    // Disable roleName field in edit mode
    this.editForm.get('roleName')?.disable();
  }

  previousState(): void {
    window.history.back();
  }

  trackByMenuId(_index: number, menu: any): any {
    return menu.menuId || menu.id || _index;
  }

  trackByMenuLinkId(_index: number, subMenu: any): any {
    return subMenu.menuLinkId || subMenu.id || _index;
  }
}
