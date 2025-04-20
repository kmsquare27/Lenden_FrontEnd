import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EMAIL_PATTERN,
  MOBILE_NUM_REGEX,
} from 'src/app/shared/common/common.constant';
import {
  UsernameValidator,
  WhiteSpaceValidator,
} from 'src/app/shared/common/common.validations';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IRoleFilter } from '../../role/role.model';
import { RoleService } from '../../role/role.service';
import { UserManagementService } from '../user-management.service';
import { AdminUser } from '../user.model';
import { TempRequestService } from './../../../core/services/temp-request.service';

@Component({
  selector: 'app-user-form',
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss'],
})
export class UserFormComponent implements OnInit {
  roles: any[] = [];
  userForm: FormGroup | null = null;
  userData: AdminUser | null = null;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private userService: UserManagementService,
    private route: Router,
    private alertService: AlertService,
    private roleService: RoleService,
    private tempRequestService: TempRequestService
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
        console.log(res);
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
        console.log(res);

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
    this.userForm = new FormGroup({
      id: new FormControl(this.userData?.id ?? null),
      userName: new FormControl(this.userData?.userName ?? '', [
        Validators.required,
        Validators.minLength(3),
        UsernameValidator.cannotContainSpace,
        WhiteSpaceValidator.cannotContainOnlySpace,
      ]),
      firstName: new FormControl(this.userData?.firstName ?? null, [
        Validators.required,
        Validators.minLength(3),
        WhiteSpaceValidator.cannotContainOnlySpace,
      ]),
      lastName: new FormControl(this.userData?.lastName ?? null, [
        Validators.required,
        Validators.minLength(3),
        WhiteSpaceValidator.cannotContainOnlySpace,
      ]),
      email: new FormControl(this.userData?.email ?? null, [
        Validators.required,
        Validators.pattern(EMAIL_PATTERN),
      ]),
      roleId: new FormControl(
        this.userData?.roleList && this.userData.roleList.length > 0
          ? this.userData.roleList[0].roleId
          : '',
        [Validators.required]
      ),
      phoneNumber: new FormControl(this.userData?.phoneNumber ?? null, [
        Validators.required,
        Validators.pattern(MOBILE_NUM_REGEX),
      ]),
      // imageUrl: new FormControl(null),
      isActive: new FormControl(this.userData ? this.userData.active : true),
      twoFactorAuthEnabled: new FormControl(
        this.userData ? this.userData.twoFactorAuthEnabled : false
      ),
    });
  }

  getRoleList(roleId: any[]) {
    const matchingRoles = this.roles.filter((role: any) =>
      roleId?.includes(role.id)
    );
    const roleNames = matchingRoles.map((role: any) => role.name);

    const roleNamesString = roleNames.join(', ');

    return roleNamesString;
  }

  get userFormControls() {
    return this.userForm?.controls;
  }

  loadData() {
    this.previousData = {
      userName: this.userData?.userName,
      firstName: this.userData?.firstName,
      lastName: this.userData?.lastName,
      email: this.userData?.email,
      roleList: this.getRoleList(
        this.userData?.roleList.map((role: any) => role.roleId)
      ),
      phoneNumber: this.userData?.phoneNumber,
      isActive: this.userData?.active,
      twoFactorAuthEnabled: this.userData?.twoFactorAuthEnabled,
    };
    this.updatedData = {
      userName: this.userForm?.value.userName,
      firstName: this.userForm?.value.firstName,
      lastName: this.userForm?.value.lastName,
      email: this.userForm?.value.email,
      roleList: this.getRoleList([parseInt(this.userForm?.value.roleId)]),
      phoneNumber: this.userForm?.value.phoneNumber,
      isActive: this.userForm?.value.isActive,
      twoFactorAuthEnabled: this.userForm?.value.twoFactorAuthEnabled,
    };
    this.displayData = JSON.stringify(this.updatedData);
  }

  AddNewUser() {
    this.loadData();
    this.remarksDetails = 'New data has been created';
    const roleId = [parseInt(this.userForm?.value.roleId)];
    delete this.userForm?.value['id'];
    delete this.userForm?.value['roleId'];
    const payload = {
      ...this.userForm?.value,
      roleId: roleId,
    };
    this.userService
      .create(payload, this.displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.route.navigate(['/admin/users']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  editUserInfo() {
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );
    const roleId = [parseInt(this.userForm?.value.roleId)];
    delete this.userForm?.value['roleId'];
    const payload = {
      ...this.userForm?.value,
      roleId: roleId,
    };
    if (this.remarksDetails.startsWith('F')) {
      this.userService
        .edit(payload, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.route.navigate(['/admin/users']);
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
}
