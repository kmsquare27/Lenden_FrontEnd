import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { Component } from '@angular/core';
import { TreeNode } from 'primeng/api';
import { AccountService } from 'src/app/auth/account.service';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DynamicMenuService } from '../dynamic-menu.service';
import { RoleService } from '../../role/role.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-dynamic-menu-list',
  templateUrl: './dynamic-menu-list.component.html',
  styleUrls: ['./dynamic-menu-list.component.scss'],
})
export class DynamicMenuListComponent {
  categories = [];
  menus: any[] = [];
  menusCopy: any[] = [];
  account: any;
  roleList: any;
  roleId: any;
  role: any;
  previousData: any;
  updatedData: any;
  updatedBrowsePermission: any;
  updatedCreatePermission: any;
  updatedModifyPermission: any;
  updatedDeletePermission: any;
  displayData: any;
  remarksDetails: any;
  activeIndex: number[] = [];

  constructor(
    private alertService: AlertService,
    private activatedRoute: ActivatedRoute,
    private accountService: AccountService,
    private roleService: RoleService,
    private dynamicMenuService: DynamicMenuService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit() {
    this.roleId = this.activatedRoute.snapshot.params['roleId'];
    // this.getRoleList();
    // this.getCategories();
    // this.getAccount();
    this.getRoleDetails();
    this.getMenuByRole(this.roleId);
  }

  getAccount() {
    this.accountService.fetch().subscribe({
      next: (res: any) => {
        console.log(res);
        this.account = res.data;
        this.getMenuByRole(this.roleId);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getRoleDetails(): void {
    this.roleService.find(this.roleId).subscribe({
      next: (res: any) => {
        console.log(res);
        this.role = res.body.data;
        console.log(this.role);
      },
      error: (err: any) => console.log(err),
    });
  }

  getMenuByRole(roleId: any) {
    this.dynamicMenuService.menuByRole(roleId).subscribe({
      next: (res: any) => {
        console.log(res);
        const sortedMenus = res.body.data.sort(
          (a: any, b: any) => a.position - b.position
        );

        // Convert 'Y'/'N' to booleans and null remains null
        const processedMenus = sortedMenus.map((menu: any) => ({
          ...menu,
          subMenus:
            menu.subMenus?.map((subMenu: any) => ({
              ...subMenu,
              browsePermission:
                subMenu.browsePermission === 'Y'
                  ? true
                  : subMenu.browsePermission === 'N'
                  ? false
                  : null,
              createPermission:
                subMenu.createPermission === 'Y'
                  ? true
                  : subMenu.createPermission === 'N'
                  ? false
                  : null,
              modifyPermission:
                subMenu.modifyPermission === 'Y'
                  ? true
                  : subMenu.modifyPermission === 'N'
                  ? false
                  : null,
              deletePermission:
                subMenu.deletePermission === 'Y'
                  ? true
                  : subMenu.deletePermission === 'N'
                  ? false
                  : null,
            })) || [],
        }));

        this.menus = processedMenus;
        this.menusCopy = JSON.parse(JSON.stringify(this.menus));
        this.activeIndex = this.menus.map((_, index) => index);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getRoleList() {
    this.roleService.query().subscribe({
      next: (res: any) => {
        console.log(res);
        this.roleList = res.data.data;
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
        console.log(res);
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

  loadData(data: any) {
    const menu = this.menusCopy.find((menu) =>
      menu.subMenus.find(
        (subMenu: any) => subMenu.parentMenuLinkId === data.parentMenuLinkId
      )
    );

    const matchingSubMenu = menu.subMenus.find(
      (subMenu: any) => subMenu.menuName === data.menuName
    );

    this.previousData = {
      menuName: menu.menuName,
      subMenuName: matchingSubMenu.menuName,
      browsePermission: matchingSubMenu.browsePermission,
      createPermission: matchingSubMenu.createPermission,
      deletePermission: matchingSubMenu.deletePermission,
      modifyPermission: matchingSubMenu.modifyPermission,
    };

    this.updatedData = {
      menuName: menu.menuName,
      subMenuName: data.menuName,
      role: this.role?.name,
      browsePermission: data.browsePermission,
      createPermission: data.createPermission,
      deletePermission: data.deletePermission,
      modifyPermission: data.modifyPermission,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  update(data: any) {
    if (data.subMenus) {
      delete data.subMenus;
    }
    this.loadData(data);

    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    if (this.remarksDetails.startsWith('F')) {
      this.dynamicMenuService
        .update(data, this.displayData, this.remarksDetails)
        .subscribe({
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
    } else {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
    }
  }
  submitAll() {
    const updates: any[] = [];

    this.menus.forEach((menu) => {
      menu.subMenus.forEach((subMenu: any) => {
        const originalMenu = this.menusCopy.find(
          (m) => m.menuLinkId === menu.menuLinkId
        );
        const originalSubMenu = originalMenu?.subMenus.find(
          (sm: any) => sm.menuLinkId === subMenu.menuLinkId
        );

        if (originalSubMenu) {
          const hasChanges = [
            'browsePermission',
            'createPermission',
            'modifyPermission',
            'deletePermission',
          ].some((perm) => subMenu[perm] !== originalSubMenu[perm]);

          if (hasChanges) {
            const updateData = {
              ...subMenu,
              menuName: menu.menuName,
              subMenuName: subMenu.menuName,
              parentMenuLinkId: menu.menuLinkId,
              roleId: this.roleId,
              role: this.role?.name,
              // Convert booleans back to 'Y'/'N'
              browsePermission: this.convertToYN(subMenu.browsePermission),
              createPermission: this.convertToYN(subMenu.createPermission),
              modifyPermission: this.convertToYN(subMenu.modifyPermission),
              deletePermission: this.convertToYN(subMenu.deletePermission),
            };
            updates.push(updateData);
          }
        }
      });
    });

    if (updates.length === 0) {
      this.alertService.showCommonAlertMessage("You haven't made any changes");
      return;
    }

    this.dynamicMenuService.batchUpdate(updates).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(
          res.body?.responseMessage || 'Changes saved successfully',
          res.body?.responseCode
        );
        this.getMenuByRole(this.roleId); // Refresh data
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Update failed'
        );
      },
    });
  }
  private convertToYN(value: boolean | null): string | null {
    if (value === null) return null;
    return value ? 'Y' : 'N';
  }
}
