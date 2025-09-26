import { TempRequestService } from './../../../core/services/temp-request.service';
import { Component, HostListener } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantGroupService } from '../merchant-group.service';
import { MerchantUserService } from '../../merchant-user/merchant-user.service';
import { AuthService } from 'src/app/auth/auth.service';

@Component({
    selector: 'app-merchant-group-form',
    templateUrl: './merchant-group-form.component.html',
    styleUrls: ['./merchant-group-form.component.scss'],
    standalone: false
})
export class MerchantGroupFormComponent {
  groupForm: FormGroup | any;
  groupDetails: any;
  isSaving = false;
  isEditMode = false;
  featureList: any;
  groupCode: any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  menuList: any[] = [];
  menusCopy: any[] = [];
  previousMenu: any;
  displayMenus: any;
  remarksDetailsMenus: any;
  previousMenus: any;
  updatedMenus: any;
  username: any;

  screenSize = window.innerWidth;
  @HostListener('window:resize', ['$event'])
  onResize(event: Event): void {
    this.screenSize = window.innerWidth;
  }

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private merchantGroupService: MerchantGroupService,
    private tempRequestService: TempRequestService,
    private merchantUserService: MerchantUserService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.username = this.authService.getLoggedInuserInfo?.userIdentity;
    this.groupCode = this.activatedRoute.snapshot.params['groupCode'] || null;
    if (this.groupCode !== null) {
      this.isEditMode = true;
      this.getDetails(this.groupCode);
      this.getGroupFeatureList(this.groupCode);
      this.getGroupMenuList(this.groupCode);
    }
    this.init();
  }

  init() {
    this.groupForm = this.fb.group({
      groupCode: [''],
      groupName: ['', Validators.required],
    });
  }

  getDetails(groupCode: any): void {
    this.merchantGroupService.find(groupCode).subscribe({
      next: (res: any) => {
        this.groupDetails = res.body.data;

        this.updateForm(this.groupDetails);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  updateForm(groupDetails: any) {
    this.groupForm.patchValue(groupDetails);
  }

  getGroupFeatureList(groupCode: any) {
    this.merchantGroupService.groupFeatures(groupCode).subscribe({
      next: (res: any) => {
        this.featureList = res.body.data.feature;

        const myQrIndex = this.featureList.findIndex(
          (feature: any) => feature.featureName === 'My QR'
        );
        if (myQrIndex !== -1) {
          this.featureList.splice(myQrIndex, 1);
        }

        this.previousData = {
          groupName: this.groupDetails.groupName,
          feature: this.featureList.map((feature: any) => ({
            featureName: feature.featureName,
            activeStatus: feature.activeStatus ? true : false,
          })),
        };
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  getGroupMenuList(groupCode: any) {
    this.merchantGroupService.groupMenus(groupCode).subscribe({
      next: (res: any) => {
        this.menuList = res.body.data;
        this.previousMenu = res.body.data.map((menu: any) => menu);
        this.menusCopy = JSON.parse(JSON.stringify(this.previousMenu));
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }

  updateFeatures() {
    let haveChangesBefore = false;

    const myQrIndex = this.featureList.findIndex(
      (feature: any) => feature.featureName === 'My QR'
    );
    if (myQrIndex !== -1) {
      this.featureList.splice(myQrIndex, 1);
    }

    const payload = {
      groupCode: this.groupCode,
      feature: [...this.featureList],
    };

    this.updatedData = {
      groupName: this.groupDetails.groupName,
      feature: this.featureList.map((feature: any) => ({
        featureName: feature.featureName,
        activeStatus: feature.isActive,
      })),
    };
    // compareChangesInArray (fieldName: any, keyField: any, previousDataArray: any, updatedDataArray: any, haveChangesBefore: boolean)
    this.remarksDetails = this.tempRequestService.compareChangesInArray(
      'Features',
      'featureName',
      this.previousData.feature,
      this.updatedData.feature,
      haveChangesBefore
    );
    this.displayData = JSON.stringify(this.updatedData);

    if (this.remarksDetails.startsWith('F')) {
      this.merchantGroupService
        .updateGroupFeatures(payload, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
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

  submit() {
    if (this.isEditMode) {
      this.updatedData = {
        groupName: this.groupForm.value.groupName,
      };

      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );
      this.displayData = JSON.stringify(this.updatedData);

      // if(this.remarksDetails.startsWith('F')) {
      this.merchantGroupService
        .update(this.groupForm?.value, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin', 'merchant-group']);
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(
              err.error.responseMessage,
              err.error.responseCode
            );
          },
        });
      // } else {
      //   this.alertService.showCommonAlertMessage("You haven't made any changes");
      // }
    } else {
      this.remarksDetails = 'New data has been created';
      this.displayData = {
        groupName: this.groupForm?.value.groupName,
      };
      this.displayData = JSON.stringify(this.displayData);

      this.merchantGroupService
        .create(this.groupForm?.value, this.displayData, this.remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin', 'merchant-group']);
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

  loadData() {
    this.previousMenus = this.menusCopy.map((data: any) => ({
      menuLink: data.menuLink,
      menuLinkCode: data.menuLinkCode,
      menuTitle: data.menuTitle,
      hasAccess: data.hasAccess,
      menuResponses: data.menuResponses,
    }));

    this.updatedMenus = this.menuList.map((menu) => ({
      menuLink: menu.menuLink,
      menuLinkCode: menu.menuLinkCode,
      menuTitle: menu.menuTitle,
      hasAccess: menu.hasAccess,
      menuResponses: menu.menuResponses,
    }));
    this.displayMenus = this.updatedMenus;
    this.displayMenus.push({ userName: this.username });
    this.displayMenus = JSON.stringify(this.displayMenus);
  }

  submitMenus() {
    this.loadData();

    let menuLinkCodeSet = new Set<string>(
      this.findAllByKey(this.menuList, 'menuLinkCode')
    );
    menuLinkCodeSet = new Set([
      ...menuLinkCodeSet,
      ...this.findAllByKeySubMenus(),
    ]);
    const menuLinkCode = Array.from(menuLinkCodeSet);

    const payload = {
      menuLinkCode,
      groupId: this.groupCode,
    };

    this.remarksDetailsMenus =
      this.tempRequestService.compareChangesInArrayForMenuPermission(
        '',
        'menuTitle',
        this.previousMenus,
        this.updatedMenus,
        false
      );

    this.merchantGroupService
      .updateGroupMenus(payload, this.displayMenus, this.remarksDetailsMenus)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  findAllByKey(obj: any, keyToFind: any): any {
    if (obj.hasAccess !== 'N') {
      return Object.entries(obj)
        .reduce(
          (acc, [key, value]: any) =>
            key === keyToFind
              ? acc.concat(value)
              : typeof value === 'object'
              ? acc.concat(this.findAllByKey(value, keyToFind))
              : acc,
          []
        )
        .filter((item) => item);
    }
  }

  findAllByKeySubMenus(): any {
    const subMenuLinkCode = this.menuList.map((menu) =>
      this.findAllByKey(menu.menuResponses, 'menuLinkCode')
    );
    return subMenuLinkCode.flat();
  }

  previousState(): void {
    window.history.back();
  }
}
