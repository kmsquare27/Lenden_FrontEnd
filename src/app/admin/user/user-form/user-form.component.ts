import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import moment from 'moment';
import { EMAIL_PATTERN } from 'src/app/shared/common/common.constant';
import {
  UsernameValidator,
  WhiteSpaceValidator,
} from 'src/app/shared/common/common.validations';
import { AlertService } from 'src/app/shared/services/alert.service';
import { DropDownServiceService } from 'src/app/shared/services/drop-down-service.service';
import { NidlengthvalidationService } from 'src/app/shared/services/nidlengthvalidation.service';
import { AgeValidatorService } from 'src/app/shared/validators/age.validator';
import { IRoleFilter } from '../../role/role.model';
import { RoleService } from '../../role/role.service';
import { UserManagementService } from '../user-management.service';
import { AdminUser } from '../user.model';
import { TempRequestService } from './../../../core/services/temp-request.service';
import { FileService } from 'src/app/core/services/file.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { catchError, tap } from 'rxjs/operators';
import { Observable, throwError } from 'rxjs';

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
  defaultCalendarDate = moment().subtract(18, 'years').toDate();
  dropdownOptions: any = {
    GENDER: [],
  };
  imagePreview: string = '';

  constructor(
    private activatedRoute: ActivatedRoute,
    private userService: UserManagementService,
    private route: Router,
    private alertService: AlertService,
    private roleService: RoleService,
    private tempRequestService: TempRequestService,
    private nidlengthvalidator: NidlengthvalidationService,
    private dropdownservice: DropDownServiceService,
    private commonService: CommonService,
    private fileService: FileService
  ) {}

  ngOnInit(): void {
    const userName = this.activatedRoute?.snapshot?.params['id'];

    this.fetchDropdownOptions('GENDER').subscribe({
      next: () => {
        if (userName) {
          this.getUserInfo(userName);
        } else {
          this.getRoles();
          this.initializeForm();
        }
      },
      error: (err) => {
        console.error('Failed to load dropdown options', err);
      },
    });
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
    const genderOption = this.dropdownOptions.GENDER.find(
      (option: any) => option.value === this.userData?.gender
    );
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
        Validators.pattern('^[0-9]{11}$'),
      ]),
      // imageUrl: new FormControl(null),
      isActive: new FormControl(this.userData ? this.userData.active : true),
      twoFactorAuthEnabled: new FormControl(
        this.userData ? this.userData.twoFactorAuthEnabled : false
      ),
      dob: new FormControl(this.userData?.dob ?? null, [
        Validators.required,
        AgeValidatorService.validate(),
      ]),
      nid: new FormControl(this.userData?.nid ?? '', [
        Validators.required,
        Validators.pattern('^[0-9]+$'),
        this.nidlengthvalidator.nidLengthValidator(),
      ]),
      gender: new FormControl(genderOption?.key || '', [Validators.required]),
      presentAddress: new FormControl(this.userData?.presentAddress ?? '', [
        Validators.required,
      ]),
      imageUrl: new FormControl(this.userData?.imageUrl ?? null, [
        ...(this.userData ? [] : [Validators.required]), // Required only for new users
      ]),
      permanentAddress: new FormControl(this.userData?.permanentAddress ?? '', [
        Validators.required,
      ]),
    });

    // Set image preview in edit mode
    if (this.userData?.imageUrl) {
      this.imagePreview = this.commonService.getImageUrl(
        this.userData.imageUrl
      );
    }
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
      dob: this.userData?.dob,
      nid: this.userData?.nid,
      gender: this.userData?.gender,
      presentAddress: this.userData?.presentAddress,
      permanentAddress: this.userData?.permanentAddress,
      picture: this.userData?.imageUrl,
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
      dob: moment(this.userForm?.value.dob).format('YYYY-MM-DD'),
      nid: this.userForm?.value.nid,
      gender: this.userForm?.value.gender,
      presentAddress: this.userForm?.value.presentAddress,
      permanentAddress: this.userForm?.value.permanentAddress,
      picture: this.userForm?.value.picture,
    };
    this.displayData = JSON.stringify(this.updatedData);

    console.log('Picture data tracking:', {
      previousPicture: this.previousData.picture,
      updatedPicture: this.updatedData.picture,
      formPictureValue: this.userForm?.value.picture,
      userDataImageUrl: this.userData?.imageUrl,
    });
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
      dob: moment(this.userForm?.value.dob).format('YYYY-MM-DD'),
      imageUrl: this.userForm?.value.picture, // Include picture in payload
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
      dob: moment(this.userForm?.value.dob).format('YYYY-MM-DD'),
      imageUrl: this.userForm?.value.picture, // Include picture in payload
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
  fetchDropdownOptions(dropdownType: string): Observable<any> {
    return this.dropdownservice.getDropdownData(dropdownType).pipe(
      tap((response: any) => {
        if (response?.data) {
          this.dropdownOptions[dropdownType] = response.data;
        }
      }),
      catchError((error) => {
        this.alertService.showWarningMessage(
          `Failed to load ${dropdownType.toLowerCase()} options`,
          'ERROR'
        );
        return throwError(error);
      })
    );
  }
  get dobError(): string {
    return AgeValidatorService.getErrorMessage(
      this.userForm?.get('dob') || null
    );
  }

  onPictureFileChange(event: any): void {
    const file =
      event && event.files && event.files.length > 0 ? event.files[0] : null;
    if (!file) return;
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedTypes = ['image/jpeg', 'image/png'];
    if (file.size > maxSize || !allowedTypes.includes(file.type)) {
      this.alertService.showCommonAlertMessage(
        'Invalid file type or size',
        'ERROR'
      );
      return;
    }
    this.imagePreview = '';
    if (!this.userForm) return;
    this.userForm.get('picture')!.setValue(null);
    const formData = new FormData();
    formData.append('file', file);
    this.fileService.public(formData).subscribe({
      next: (res: any) => {
        if (res.body?.data) {
          if (!this.userForm) return;
          this.userForm.get('picture')!.setValue(res.body.data);
          this.userForm.get('picture')!.markAsTouched();
          this.imagePreview = this.commonService.getImageUrl(res.body.data);
          this.userForm.markAsDirty();
          console.log('Picture uploaded successfully:', {
            fileUrl: res.body.data,
            imagePreview: this.imagePreview,
            formValue: this.userForm.get('picture')!.value,
          });
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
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
