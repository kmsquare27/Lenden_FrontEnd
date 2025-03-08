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
        const sortedMenus = res.body.data.sort((a: any, b: any) => {
          return a.position - b.position;
        });
        this.menus = sortedMenus;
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
  // getAll() {
  //   this.dynamicMenuService.all().subscribe({
  //     next: (res: any) => {
  //       console.log(res);
  //       this.menus = res.body.data;
  //     },
  //     error: (err: any) => {
  //       this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
  //     }
  //   })
  // }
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
    const updates: any = [];

    this.menus.forEach((menu, menuIndex) => {
      menu.subMenus.forEach((subMenu: any) => {
        const original = this.menusCopy[menuIndex]?.subMenus.find(
          (sm: any) => sm.menuLinkId === subMenu.menuLinkId
        );

        if (original) {
          const previousData = {
            browse: original.browsePermission,
            create: original.createPermission,
            modify: original.modifyPermission,
          };

          const currentData = {
            browse: subMenu.browsePermission,
            create: subMenu.createPermission,
            modify: subMenu.modifyPermission,
          };

          const remarksDetails = this.tempRequestService.compareChanges(
            previousData,
            currentData
          );

          if (remarksDetails.startsWith('F')) {
            updates.push({
              menuLinkId: subMenu.menuLinkId,
              roleId: this.roleId,
              browsePermission: subMenu.browsePermission,
              createPermission: subMenu.createPermission,
              modifyPermission: subMenu.modifyPermission,
              displayData: JSON.stringify(currentData),
              remarksDetails: remarksDetails,
            });
          }
        }
      });
    });

    if (updates.length === 0) {
      this.alertService.showCommonAlertMessage('No changes detected');
      return;
    }

    this.dynamicMenuService.batchUpdate(updates).subscribe({
      next: (res: any) => {
        this.alertService.showCommonAlertMessage(
          res.body?.responseMessage || 'Batch update successful',
          res.body?.responseCode || 200
        );
        this.getMenuByRole(this.roleId); // Refresh data
        this.menusCopy = JSON.parse(JSON.stringify(this.menus)); // Update copy
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error?.responseMessage || 'Batch update failed',
          err.error?.responseCode || 500
        );
      },
    });
  }
}
