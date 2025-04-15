import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { finalize, Observable } from 'rxjs';
import { AlertService } from 'src/app/shared/services/alert.service';
import { TempRequestService } from './../../../core/services/temp-request.service';

import { jwtDecode } from 'jwt-decode';
import { DynamicMenuService } from '../../dynamic-menu/dynamic-menu.service';
import { IRole, NewRole } from '../role.model';
import { RoleService } from '../role.service';
type PartialWithRequiredKeyOf<T extends { id: unknown }> = Partial<
  Omit<T, 'id'>
> & { id: T['id'] };

/**
 * Type for createFormGroup and resetForm argument.
 * It accepts IRole for edit and NewRoleFormGroupInput for create.
 */
type RoleFormGroupInput = IRole | PartialWithRequiredKeyOf<NewRole>;

type RoleFormDefaults = Pick<NewRole, 'id'>;

type RoleFormGroupContent = {
  roleName: FormControl<IRole['roleName']>;
  isActive: FormControl<IRole['isActive']>;
};

export type RoleFormGroup = FormGroup<RoleFormGroupContent>;

@Component({
  selector: 'app-role-form',
  templateUrl: './role-form.component.html',
  styleUrls: ['./role-form.component.scss'],
})
export class RoleFormComponent {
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
    // const roleId = this.activatedRoute.snapshot.params['id'] || null;
    let decoded: any;

    const token = sessionStorage.getItem('authtoken');
    if (token) {
      try {
        decoded = jwtDecode<any>(token);
        console.log('Decoded token:', decoded.userRole[0]);
      } catch (err) {
        console.error('Invalid token', err);
      }
    }
    // console.log(roleId);
    if (decoded.userRole[0] !== null) {
      this.getDetails(decoded.userRole[0]);
      this.isEditMode = true;
    }

    this.loadAllMenus();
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
            // Keep permissions as-is (including null)
            browsePermission: sub.browsePermission, // 'Y', 'N', or null
            createPermission: sub.createPermission,
            modifyPermission: sub.modifyPermission,
            deletePermission: sub.deletePermission,
          })),
        }));
        this.originalMenus = JSON.parse(JSON.stringify(this.menus));
      },
      error: (err) => {
        console.error('Error loading menu permissions:', err);
      },
    });
  }

  // loadAllMenus(): void {
  //   this.dynamicMenuService.all().subscribe({
  //     next: (res) => {
  //       this.menus = res.data.map((menu: any) => ({
  //         ...menu,
  //         subMenus: menu.subMenus.map((sub: any) => ({
  //           ...sub,
  //           browsePermission: 'N',
  //           createPermission: 'N',
  //           modifyPermission: 'N',
  //           deletePermission: 'N',
  //         })),
  //       }));

  //       this.originalMenus = JSON.parse(JSON.stringify(this.menus));
  //     },
  //     error: (err) => {
  //       this.alertService.showCommonAlertMessage(
  //         'Failed to load menus. Please try again later.',
  //         'E100000'
  //       );
  //       console.error('Error loading menus:', err);
  //     },
  //   });
  // }

  loadAllMenus(): void {
    this.dynamicMenuService.all().subscribe({
      next: (res) => {
        this.menus = res.data.map((menu: any) => ({
          ...menu,
          subMenus: menu.subMenus.map((sub: any) => ({
            ...sub,
            // Only initialize permissions to 'N' if they are not null
            browsePermission: sub.browsePermission === null ? null : 'N',
            createPermission: sub.createPermission === null ? null : 'N',
            modifyPermission: sub.modifyPermission === null ? null : 'N',
            deletePermission: sub.deletePermission === null ? null : 'N',
          })),
        }));
        this.originalMenus = JSON.parse(JSON.stringify(this.menus));
      },
      error: (err) => {
        this.alertService.showCommonAlertMessage(
          'Failed to load menus. Please try again later.',
          'E100000'
        );
        console.error('Error loading menus:', err);
      },
    });
  }

  getDetails(id: string | any): void {
    this.roleService.find(id).subscribe({
      next: (res: any) => {
        console.log(res);

        this.role = res.body.data;
        console.log(this.role);

        this.updateForm(this.role as any);
      },
      error: (err: any) => console.log(err),
    });
  }

  createRoleFormGroup(
    role: RoleFormGroupInput = { id: null, isActive: true }
  ): RoleFormGroup {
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
      isActive: new FormControl(roleRawValue.isActive),
    });
  }

  get roleFormControls() {
    return this.roleForm?.controls;
  }

  loadData() {
    this.previousData = {
      name: this.role?.name,
      isActive: this.role?.isActive,
    };

    this.updatedData = {
      roleName: this.editForm?.value.roleName,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }
  // collectMenuPermissions(): any[] {
  //   const permissions: any[] = [];
  //   this.menus.forEach((menu) => {
  //     menu.subMenus.forEach((subMenu: any) => {
  //       const { roleId, ...filteredSubMenu } = subMenu;
  //       permissions.push({
  //         ...filteredSubMenu,
  //         roleId: null,
  //         menuLinkId: subMenu.menuLinkId,
  //         browsePermission: subMenu.browsePermission === true ? 'Y' : 'N',
  //         createPermission: subMenu.createPermission === true ? 'Y' : 'N',
  //         modifyPermission: subMenu.modifyPermission === true ? 'Y' : 'N',
  //         deletePermission: subMenu.deletePermission === true ? 'Y' : 'N',
  //       });
  //     });
  //   });
  //   return permissions;
  // }

  collectMenuPermissions(): any[] {
    const permissions: any[] = [];

    this.menus.forEach((menu, menuIndex) => {
      menu.subMenus.forEach((subMenu: any, subMenuIndex: number) => {
        // Find the corresponding original sub-menu
        const originalSubMenu =
          this.originalMenus[menuIndex]?.subMenus[subMenuIndex];

        // Check if any permission has changed
        const hasChanges =
          subMenu.browsePermission !== originalSubMenu?.browsePermission ||
          subMenu.createPermission !== originalSubMenu?.createPermission ||
          subMenu.modifyPermission !== originalSubMenu?.modifyPermission ||
          subMenu.deletePermission !== originalSubMenu?.deletePermission;

        // Only include in payload if changes exist
        if (hasChanges) {
          const { roleId, ...filteredSubMenu } = subMenu;
          permissions.push({
            ...filteredSubMenu,
            roleId: null,
            menuLinkId: subMenu.menuLinkId,
            browsePermission:
              subMenu.browsePermission === null
                ? null
                : subMenu.browsePermission
                ? 'Y'
                : 'N',
            createPermission:
              subMenu.createPermission === null
                ? null
                : subMenu.createPermission
                ? 'Y'
                : 'N',
            modifyPermission:
              subMenu.modifyPermission === null
                ? null
                : subMenu.modifyPermission
                ? 'Y'
                : 'N',
            deletePermission:
              subMenu.deletePermission === null
                ? null
                : subMenu.deletePermission
                ? 'Y'
                : 'N',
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
    console.log(payload);

    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );

      if (this.remarksDetails.startsWith('F')) {
        this.subscribeToSaveResponse(
          this.roleService.update(
            payload,
            this.displayData,
            this.remarksDetails
          )
        );
      } else {
        this.alertService.showCommonAlertMessage(
          "You haven't made any changes"
        );
      }
    } else {
      this.remarksDetails = 'New data has been created';
      this.displayData = JSON.stringify(payload);
      this.subscribeToSaveResponse(
        this.roleService.create(payload, this.displayData, this.remarksDetails)
      );
    }
  }

  getRole(form: RoleFormGroup): IRole | NewRole {
    return form.getRawValue() as IRole | NewRole;
  }

  protected subscribeToSaveResponse(
    result: Observable<HttpResponse<any>>
  ): void {
    result.pipe(finalize(() => this.onSaveFinalize())).subscribe({
      next: (res: any) =>
        this.onSaveSuccess(res.body.responseMessage, res.body.responseCode),
      error: (err) =>
        this.onSaveError(err.error.responseMessage, err.error.responseCode),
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
    form.reset(
      {
        ...roleRawValue,
        id: { value: roleRawValue.id, disabled: true },
      } as any /* cast to workaround https://github.com/angular/angular/issues/46458 */
    );
  }

  private getFormDefaults(): RoleFormDefaults {
    return {
      id: null,
    };
  }

  protected updateForm(role: IRole): void {
    this.role = role;
    this.resetForm(this.editForm, role);
  }

  previousState(): void {
    window.history.back();
  }
}
