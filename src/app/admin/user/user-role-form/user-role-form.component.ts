import { Component } from '@angular/core';
import { IRoleFilter } from '../../role/role.model';
import { FormGroup, FormControl } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { RoleService } from '../../role/role.service';
import { UserManagementService } from '../user-management.service';
import { AdminUser } from '../user.model';

@Component({
    selector: 'app-user-role-form',
    templateUrl: './user-role-form.component.html',
    styleUrls: ['./user-role-form.component.scss'],
    standalone: false
})
export class UserRoleFormComponent {
  roles: any[] = [];
  userRoleForm: FormGroup | any;
  userData: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private userService: UserManagementService,
    private route: Router,
    private alertService: AlertService,
    private roleService: RoleService
  ) {}

  ngOnInit(): void {
    const userName = this.activatedRoute?.snapshot?.params['id'];
    if (userName) {
      this.getUserInfo(userName);
    } else {
      this.getRoles();
      this.initializeForm();
    }
  }

  getUserInfo(id: string) {
    this.userService.getUserInformation(id).subscribe({
      next: (res: any) => {
        if (res) {
          this.userData = res.data;
          this.getRoles();
          this.initializeForm();
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
          this.route.navigate(['/admin/users']);
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
        this.route.navigate(['/admin/users']);
      },
    });
  }

  getRoles() {
    const roleQuery = new IRoleFilter(0, -1);
    this.roleService.query(roleQuery).subscribe({
      next: (res: any) => {
        if (res) {
          this.roles = res.data.data;
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  private initializeForm() {
    this.userRoleForm = new FormGroup({
      roleIds: new FormControl(null),
    });
  }

  get userRoleFormControls() {
    return this.userRoleForm?.controls;
  }

  AddNewUser() {
    // delete this.userRoleForm?.value['id'];
    // console.log(this.userRoleForm?.value);
    // this.userService.create(this.userRoleForm?.value).subscribe({
    //   next: (res: any) => {
    //     this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
    //     this.route.navigate(['/admin/users']);
    //   },
    //   error: (err: any) => {
    //     this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
    //   }
    // })
  }

  editUserInfo() {
    // this.userService.edit(this.userRoleForm?.value).subscribe({
    //   next: (res: any) => {
    //     this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
    //     this.route.navigate(['/admin/users']);
    //   },
    //   error: (err: any) => {
    //     this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
    //   }
    // })
  }
}
