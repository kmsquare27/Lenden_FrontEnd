import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertService } from '../../../shared/services/alert.service';
import { TempRequestService } from '../../../core/services/temp-request.service';
import { MenuInfo, MenuInfoEdit } from '../ussd-menu.model';
import { catchError, forkJoin, mapTo, Observable, of, tap } from 'rxjs';
import { UssdMenuService } from '../ussd-menu.service';
import { LayoutService } from '../../../layout/service/app.layout.service';
import { OptionService } from '../../option/option.service';
import { ResponseCodeEnum } from '../../../shared/Entity/response.enum';

interface Option {
  value: string;
  id: number;
}

@Component({
    selector: 'app-menu-form',
    templateUrl: './menu-form.component.html',
    styleUrls: ['./menu-form.component.scss'],
    standalone: false
})
export class MenuFormComponent implements OnInit {
  isEditMode = false;
  menuForm: FormGroup;
  menuInfoDetails: MenuInfo | null = null;

  originalTransactionTypeList: any[] = [];
  originalChildMenuList: any[] = [];
  originalChildOptionList: any[] = [];

  menuTypeList: Option[] = [
    { id: 1, value: 'Common' },
    { id: 2, value: 'Customer' },
    { id: 3, value: 'Merchant' },
  ];
  transactionTypeList: Option[] = [];
  childMenuList: Option[] = [];
  childOptionList: Option[] = [];

  constructor(
    private ussdMenuService: UssdMenuService,
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private tempRequestService: TempRequestService,
    public layoutService: LayoutService,
    private optionService: OptionService,
    private cdr: ChangeDetectorRef
  ) {
    this.menuForm = this.fb.group({
      title: ['', Validators.required],
      type: ['', Validators.required],
      telcoChargeConfigurations: ['', Validators.required],
      priority: ['', [Validators.required, Validators.min(1)]],
      radioOption: [''],
      childMenus: this.fb.array([]),
      optionInfos: this.fb.array([]),
    });
  }

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.params['id'] || null;

    // Fetch dropdown options and set form values
    this.fetchAllDropDownOptions().subscribe(() => {
      if (id !== null) {
        this.isEditMode = true;
        this.getMenuDetails(id);
      }
    });
  }

  get childMenus(): FormArray {
    return this.menuForm.get('childMenus') as FormArray;
  }

  get optionInfos(): FormArray {
    return this.menuForm.get('optionInfos') as FormArray;
  }

  addChildMenu(menu = { childMenu: '' }): void {
    this.childMenus.push(
      this.fb.group({
        childMenu: [menu.childMenu, Validators.required],
      })
    );
  }

  addChildOption(option = { optionInfo: '' }): void {
    this.optionInfos.push(
      this.fb.group({
        optionInfo: [option.optionInfo, Validators.required],
      })
    );
  }

  deleteChildMenu(index: number): void {
    this.childMenus.removeAt(index);
  }

  deleteChildOption(index: number): void {
    this.optionInfos.removeAt(index);
  }

  onTelcoChargeConfigChange(event: any): void {
    // Handle the change event here
  }

  onRadioChange(): void {
    // Clear existing child controls when the radio option changes
    if (this.menuForm.get('radioOption')?.value === 'Menu') {
      while (this.optionInfos.length !== 0) {
        this.optionInfos.removeAt(0);
      }
    } else {
      while (this.childMenus.length !== 0) {
        this.childMenus.removeAt(0);
      }
    }
  }

  private createSaveProcess(payload: MenuInfo) {
    const remarksDetails = 'New Menu has been created';
    this.ussdMenuService
      .saveMenu(payload, JSON.stringify(payload), remarksDetails)
      .subscribe({
        next: (res: any) => {
          if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.alertService.showSuccessMessage();
          } else {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
          }
          this.router.navigate(['/admin', 'ussd-menu']);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  private editSaveProcess(payload: MenuInfoEdit) {
    const remarksDetails = this.tempRequestService.compareChanges(
      this.menuInfoDetails,
      payload
    );
    if (remarksDetails.startsWith('F')) {
      this.ussdMenuService
        .updateMenu(payload, JSON.stringify(payload), remarksDetails)
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin', 'ussd-menu']);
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

  onSubmit(): void {
    const {
      title,
      type,
      priority,
      telcoChargeConfigurations,
      radioOption,
      childMenus,
      optionInfos,
    } = this.menuForm.value;
    let childMenusPoplulated: any[] = [];
    let optionInfosPopulated: any[] = [];

    if (radioOption === 'Menu') {
      childMenus.forEach((single: any) => {
        const data = this.originalChildMenuList.find(
          (item) => item.id === single.childMenu
        );
        childMenusPoplulated.push(data);
      });
    } else if (radioOption === 'Option') {
      optionInfos.forEach((single: any) => {
        const data = this.originalChildOptionList.find(
          (item) => item.id === single.optionInfo
        );
        optionInfosPopulated.push(data);
      });
    }

    const payload: MenuInfo = {
      title,
      type,
      priority,
      hasDependency:
        childMenusPoplulated.length > 0 || optionInfosPopulated.length > 0,
      telcoChargeConfigurations: this.originalTransactionTypeList.find(
        (item) => item.id === telcoChargeConfigurations
      ),
      childMenus: childMenusPoplulated,
      optionInfos: optionInfosPopulated,
    };
    if (this.menuInfoDetails?.id) {
      const id = this.menuInfoDetails.id;
      this.editSaveProcess({ ...payload, id });
    } else {
      this.createSaveProcess(payload);
    }
  }

  setFormValues(data: MenuInfo | null) {
    if (!data) return;

    const radioOption = data.childMenus.length
      ? 'Menu'
      : data.options?.length
      ? 'Option'
      : '';

    this.menuForm.patchValue({
      id: data.id,
      title: data.title,
      type: data.type,
      priority: data.priority,
      telcoChargeConfigurations: data.telcoChargeConfigurations?.id,
      radioOption: radioOption,
    });

    if (radioOption === 'Menu') {
      data.childMenus.forEach((item) =>
        this.addChildMenu({ childMenu: item.id })
      );
    } else if (radioOption === 'Option') {
      data.options?.forEach((item) =>
        this.addChildOption({ optionInfo: item.id })
      );
    }
  }

  getMenuDetails(id: string): void {
    this.ussdMenuService.getMenu(id).subscribe({
      next: (res: any) => {
        this.menuInfoDetails = res.body;
        this.setFormValues(this.menuInfoDetails);
      },
      error: (err: any) => {
        this.alertService.showCommonAlertMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
      },
    });
  }

  private fetchAllDropDownOptions(): Observable<void> {
    return forkJoin({
      transactionTypes: this.ussdMenuService
        .getAllCharges()
        .pipe(catchError((error) => of([]))),
      childMenus: this.ussdMenuService
        .getMenus()
        .pipe(catchError((error) => of([]))),
      childOptions: this.optionService
        .getOptions()
        .pipe(catchError((error) => of([]))),
    }).pipe(
      tap(({ transactionTypes, childMenus, childOptions }: any) => {
        this.transactionTypeList = transactionTypes.map((item: any) => ({
          id: item.id,
          value: `${item.category} - ${item.type}`,
        }));

        this.childMenuList = childMenus.map((item: any) => ({
          id: item.id,
          value: item.title,
        }));

        this.childOptionList = childOptions.map((item: any) => ({
          id: item.id,
          value: item.title,
        }));

        this.originalTransactionTypeList = transactionTypes;
        this.originalChildMenuList = childMenus;
        this.originalChildOptionList = childOptions;
        this.cdr.detectChanges();
      }),
      mapTo(undefined)
    );
  }
}
