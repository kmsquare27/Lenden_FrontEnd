import { TempRequestService } from './../../../core/services/temp-request.service';
import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  EMAIL_PATTERN,
  MOBILE_NUM_REGEX,
} from 'src/app/shared/common/common.constant';
import { WhiteSpaceValidator } from 'src/app/shared/common/common.validations';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IMerchantRegisteredFilter } from '../../merchant/merchant-registered/merchant-registered.model';
import { MerchantService } from '../../merchant/merchant.service';
import { IRole, IRoleFilter } from '../../role/role.model';
import { RoleService } from '../../role/role.service';
import { IMerchant, MerchantEditPayload } from '../merchant-user.models';
import { MerchantUserService } from '../merchant-user.service';

@Component({
  selector: 'app-merchant-form',
  templateUrl: './merchant-form.component.html',
  styleUrls: ['./merchant-form.component.scss'],
})
export class MerchantFormComponent {
  merchantForm: FormGroup | null = null;
  merchantValidateForm: FormGroup | null = null;
  merchantDetails: IMerchant | null = null;
  // roleDropDown: IRole[] = [];
  merChantDropDown: any[] = [];
  merchantList: any[] = [];
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  roleDropDown = [
    { code: 1001, name: 'Admin' },
    { code: 1002, name: 'User' },
    { code: 1004, name: 'Counter' },
    { code: 1003, name: 'Scanner' },
    { code: 1005, name: 'Merchant' },
  ];

  constructor(
    private activatedRoute: ActivatedRoute,
    private merchantUserService: MerchantUserService,
    private merchantService: MerchantService,
    private route: Router,
    private alertService: AlertService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    // this.getDropDowns();
    this.getRegisteredMerchantList();
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getMerchantDetails(id);
    } else {
      this.initiateForm();
    }
  }

  // getDropDowns() {
  //   const rquery = new IRoleFilter(0, -1);
  //   this.merchantUserService.getMarchantUserRole().subscribe({
  //     next: (res: any) => {
  //       if (res) {
  //         this.roleDropDown = res.data;
  //       } else {
  //         this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
  //       }
  //     },
  //     error: (err: any) => {
  //       this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
  //     }
  //   })

  // }

  protected getRegisteredMerchantList() {
    const merchantQueryModel = new IMerchantRegisteredFilter(0, -1);
    this.merchantService.merchantRegQuery(merchantQueryModel).subscribe({
      next: (res: any) => {
        this.merchantList = [...res.data.data];
        console.log('Merchant List:', this.merchantList);
      },
      error: (err: any) => {
        console.log(err);
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  getMerchantDetails(code: any) {
    this.merchantUserService.getMerchantDetails(code).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.merchantDetails = res.data;
          this.initiateForm();
          this.setValidation();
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
        this.route.navigate(['/admin', 'merchant-user-management']);
      },
    });
  }

  initiateForm() {
    this.merchantForm = new FormGroup({
      id: new FormControl(this.merchantDetails?.id),
      merchantIdentity: new FormControl(
        this.merchantDetails?.merchantIdentity,
        [Validators.required]
      ),
      userName: new FormControl(this.merchantDetails?.userName, [
        Validators.required,
        WhiteSpaceValidator.cannotContainOnlySpace,
        WhiteSpaceValidator.cannotContainSpaceInBewteenText,
      ]),
      mobileNo: new FormControl(this.merchantDetails?.mobileNo, [
        Validators.required,
        Validators.pattern(MOBILE_NUM_REGEX),
      ]),
      email: new FormControl(this.merchantDetails?.email, [
        Validators.pattern(EMAIL_PATTERN),
      ]),
      // password: new FormControl(null, [Validators.required]),
      isActive: new FormControl(this.merchantDetails?.isActive),
      role: new FormControl(this.merchantDetails?.role, [Validators.required]),
    });
  }

  setValidation() {
    if (this.merchantDetails) {
      this.merchantForm?.get('password')?.setValidators(null);
    }
  }

  // getRoleName(roleCode: any) {
  //   return this.roleDropDown.find((el: any) => el.roleCode === roleCode)
  //     ?.roleName;
  // }

  loadData() {
    this.previousData = {
      merchantIdentity: this.merchantDetails?.merchantIdentity,
      userName: this.merchantDetails?.userName,
      mobileNo: this.merchantDetails?.mobileNo,
      email: this.merchantDetails?.email,
      isActive: this.merchantDetails?.isActive,
      // role: this.getRoleName(this.merchantDetails?.role),
    };

    this.updatedData = {
      merchantIdentity: this.merchantForm?.value.merchantIdentity,
      userName: this.merchantForm?.value.userName,
      mobileNo: this.merchantForm?.value.mobileNo,
      email: this.merchantForm?.value.email,
      isActive: this.merchantForm?.value.isActive,
      // role: this.getRoleName(this.merchantForm?.value.role),
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  validateCreation() {
    this.merchantValidateForm = this.merchantForm;
    delete this.merchantValidateForm?.value.id;
    delete this.merchantValidateForm?.value.isActive;
    this.merchantUserService
      .validateUserCreation(this.merchantValidateForm?.value)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode.startsWith('S')) {
            this.create();
          } else {
            this.alertService.showCommonAlertMessage(
              res.responseMessage,
              res.responseCode
            );
          }
        },
      });
  }

  create() {
    this.loadData();
    this.remarksDetails = 'New data has been created';
    this.merchantUserService
      .createMerchantUser(
        this.merchantForm?.value,
        this.displayData,
        this.remarksDetails
      )
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.route.navigate(['/admin', 'merchant-user-management']);
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.route.navigate(['/admin', 'merchant-user-management']);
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

  edit() {
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );
    const payload = new MerchantEditPayload();
    payload.id = this.merchantForm?.get('id')?.value;
    payload.isActive = this.merchantForm?.get('isActive')?.value;
    payload.role = this.merchantForm?.get('role')?.value;
    payload.mobileNo = this.merchantForm?.get('mobileNo')?.value;
    payload.email = this.merchantForm?.get('email')?.value;

    this.merchantUserService.validateEditMerchant(payload).subscribe({
      next: (res: any) => {
        console.log(res.responseCode);

        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          if (this.remarksDetails.startsWith('F')) {
            this.merchantUserService
              .editMerchantUser(payload, this.displayData, this.remarksDetails)
              .subscribe({
                next: (res: any) => {
                  if (
                    res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL
                  ) {
                    this.alertService.showCommonAlertMessage(
                      res.body.responseMessage,
                      res.body.responseCode
                    );
                    this.route.navigate(['/admin', 'merchant-user-management']);
                  } else {
                    this.alertService.showCommonAlertMessage(
                      res.body.responseMessage,
                      res.body.responseCode
                    );
                    this.route.navigate(['/admin', 'merchant-user-management']);
                  }
                },
                error: (err: any) => {
                  this.alertService.showErrorMessage(
                    err.error.responseMessage,
                    err.error.responseCode
                  );
                },
              });
          } else {
            this.alertService.showCommonAlertMessage(
              "You haven't made any changes"
            );
          }
        } else {
          this.alertService.showAlertMessage(
            res.responseMessage,
            res.responseCode
          );
        }
      },
    });
  }
}
