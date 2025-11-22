import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { FileService } from 'src/app/core/services/file.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AppsettingsService } from '../../application-settings/appsettings.service';
import { ChargeService } from '../../charges-fees/charge.service';
import { notificationInfoResponse } from '../promotion.models';
import { linkedFeatureResponse } from '../promotion.models';
import { PromotionService } from '../promotion.service';
import { DatePipe } from '@angular/common';
import { ValidatorFn, AbstractControl } from '@angular/forms';
import { Editor, Toolbar } from 'ngx-editor';

const greaterThanZeroValidator: ValidatorFn = (control: AbstractControl) => {
  const value = control.value;

  if (value !== null && value <= 0) {
    return { greaterThanZero: true };
  }

  return null;
};


@Component({
    selector: 'app-banner-form',
    templateUrl: './banner-form.component.html',
    styleUrls: ['./banner-form.component.scss'],
    standalone: false
})
export class BannerFormComponent implements OnInit {
  roles: any[] = [];
  bannerForm: FormGroup | any;
  bannerDetails: any;
  locationDropDown: any[] = [];
  bannerCategoryDropDown: any[] = [];
  bannerStatusDropDown: any[] = [];
  actionCodeDropDown: any[] = [];
  image: any;
  isEditMode: boolean = false;
  userTypes: any = []
  notificationTypes!: notificationInfoResponse[];
  showOrderButton: boolean = true;
  showRequiredIcon: boolean = false;
  isImageUploaded: boolean = false;
  imageRequiredIcon: boolean = false;
  queryModel: any;
  maxDate: any = new Date();
  minDate: any = new Date();
  bannerTitleMaxLength: number = 90;
  maxLength: number = 250;
  remainingChars: number = this.maxLength;
  bannerTitleRemainingChars: number = this.bannerTitleMaxLength;
  remainingCharsPush: number = this.maxLength;
  isLimitExceeded: boolean = false; 
  showRemainingChars: boolean = false;
  showBannerTitleRemainingChars: boolean = false;
  showRemainingCharsPush: boolean = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  schedulingDropdown: any;
  repeatDropdown = [
    {value: 1, name: 'Day'},
    {value: 2, name: 'Week'}
  ]
  recuringWeekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  recuringWeekDaysColor: boolean[] = new Array(10).fill(false);
  recuringWeekDaysResponse: Map<string, string> = new Map([
    ['7', 'Sun'],
    ['1', 'Mon'],
    ['2', 'Tue'],
    ['3', 'Wed'],
    ['4', 'Thu'],
    ['5', 'Fri'],
    ['6', 'Sat'],
  ]);
  makeDisableEnableCreateButton: boolean = false;
  linkedFeatures!: linkedFeatureResponse [];
  editor: Editor | any;
  editor2: Editor | any;
  toolbar: Toolbar = [
    ['bold', 'italic'],
    ['underline'],
    ['ordered_list', 'bullet_list'],
    ['text_color', 'background_color'],
    ['align_left', 'align_center', 'align_right'],
  ];

  RecuringWeekValidation = new Map<string, number>([ ['Sat', 7], ['Sun', 1], ['Mon', 2], ['Tue', 3], ['Wed', 4], ['Thu', 5], ['Fri', 6] ]);
  checkDays =  new Array(10).fill(true);

  notificationLocationOptions = [
    {value: 'F100', name: 'Offer'},
    {value: 'A100', name: 'Alert'}
  ]

  weekDaysValidation: boolean = false;
  startRecuringDay: any;
  endRecuringDay: any;

  constructor(
    private activatedRoute: ActivatedRoute,
    private bannerService: PromotionService,
    private router: Router,
    private alertService: AlertService,
    private fileService: FileService,
    private chargeService: ChargeService,
    private appSettingService: AppsettingsService,
    private commonService: CommonService,
    private tempRequestService: TempRequestService,
    private datePipe: DatePipe
  ) { }

  ngOnInit(): void {
    this.editor = new Editor({ inputRules: true });
    this.editor2 = new Editor();
    this.getDropDowns();
    this.bannerForm = new FormGroup({
      id: new FormControl(),
      notificationTitle: new FormControl(''),
      notificationDescription: new FormControl(''),
      bannerTitle: new FormControl(''),
      description: new FormControl(''),
      imageOnly: new FormControl(false),
      bannerImage: new FormControl(''),
      // actionCode: new FormControl('', [Validators.required]),
      // actionUrl: new FormControl('', [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace, WhiteSpaceValidator.cannotContainSpaceInBewteenText]),
      // merchantUrl: new FormControl('', [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace, WhiteSpaceValidator.cannotContainSpaceInBewteenText]),
      // bannerLocation: new FormControl('', [Validators.required]),
      // promotionalBannerCategory: new FormControl('', [Validators.required]),
      isActive: new FormControl(true, [Validators.required]),
      schedulerType: new FormControl('',[Validators.required]),
      startDate: new FormControl('',[Validators.required]),
      endDate: new FormControl('',[Validators.required]),
      frequencyType: new FormControl(),
      frequencyRate: new FormControl(),
      frequencyDays: new FormControl(),
      userType: new FormControl('', [Validators.required]),
      notificationType: new FormControl('', [Validators.required]),
      linkedFeatureCode: new FormControl('', [Validators.required]),
      linkedUrl: new FormControl(''),
      showingOrder: new FormControl(null, [Validators.required, greaterThanZeroValidator]),
      bannerLocation: new FormControl(''),
      // isNeededPushNotification: new FormControl(false),
      fileSource: new FormControl(null)
    })
    const id = this.activatedRoute?.snapshot?.params['id'];
    if (id) {
      this.getBannerInfo(id);
      this.isEditMode = true;
    }
    else {
      this.initializeForm();
    }
    this.bannerForm.get('isActive').valueChanges.subscribe((isActive: boolean) => {
      if (!isActive) {
        this.bannerForm.get('isNeededPushNotification').setValue(false);
      }
    });
  }

  characterLimitValidator(maxLength: number) {
    return (control: FormControl) => {
      if (control.value && control.value.length > maxLength) {
        return { characterLimitExceeded: true };
      }
      return null;
    };
  }

  private formatDate(date: Date): string {
    return this.datePipe.transform(date, 'yyyy-MM-dd HH:mm:ss') || '';
  }

  setMinMaxDate(data: any) {
    const startDate = this.bannerForm.get('startDate')?.value;
    const endDate = this.bannerForm.get('endDate')?.value;
    
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      this.bannerForm.get('endDate')?.setErrors({ 'invalidEndDate': true });
    } else {
      this.bannerForm.get('endDate')?.setErrors(null);
    }
    this.setMinimumDateAlert(data);
    
    if( startDate && endDate ) this.setRecuringValidation();
    if( startDate && endDate ) {
      this.recuringValidation(startDate, endDate);
    }
  }

  recuringValidation(startDate: any, endDate : any) {
    const newDate1 = new Date(startDate);
      const newEndDate = new Date(endDate);
      const differenceInMilliseconds = newEndDate.getTime() - newDate1.getTime();
      const differenceInDays = Math.ceil(differenceInMilliseconds / (1000 * 60 * 60 * 24));
      const weekDay = this.datePipe.transform(newDate1, 'EEE');
      this.startRecuringDay = weekDay;
      
      let index;
      if (weekDay != null) index = this.RecuringWeekValidation.get(weekDay);     
      
      if(differenceInDays < 7 && index) {
        let num = index + differenceInDays - 1;
        if(num > 7) num %= 7;
        this.endRecuringDay = this.recuringWeekDays[num - 1];

        this.checkDays =  new Array(10).fill(false);
        let temp = index;
        for(let i = 1; i <= differenceInDays; i++) {
          if(temp > 7) temp = 1;
          this.checkDays[temp] = true;
          temp++;
        }
      } else this.checkDays =  new Array(10).fill(true);
      this.setWeekDaysValidation();
  }

  setMinimumDateAlert(dialog: any) {
    const currentDate = new Date();
    if(dialog === '1') {
      const dialogDate = new Date(this.bannerForm?.value?.startDate);
      if(dialogDate < currentDate) {
        this.bannerForm.get('startDate')?.setErrors({ 'invalidStartDate': true });
      } else {
        this.bannerForm.get('startDate')?.setErrors(null);
      }
    }
  }

  setRecuringValidation() {
    if(this.bannerForm.get('frequencyRate')?.value != null && this.bannerForm.get('frequencyRate')?.value < 1) {
      this.bannerForm.get('frequencyRate')?.setErrors({ 'invalidRecuringDay': true });
     } else {
       const startDate = this.bannerForm.get('startDate')?.value;
       const endDate = this.bannerForm.get('endDate')?.value;
   
       if (startDate && endDate) {
         const day = this.bannerForm.get('frequencyRate')?.value;
         const maxDate = this.increaseDateByDays(startDate, day);
         if(maxDate > endDate) {
           this.bannerForm.get('frequencyRate')?.setErrors({ 'invalidRecuringRate': true });
         } else this.bannerForm.get('frequencyRate')?.setErrors(null);
       }
     }

  }

  increaseDateByDays(dateString: any, daysToAdd: any) {
    const dateParts = dateString.split(' ');
    const datePart = dateParts[0];
    const timePart = dateParts[1];

    const originalDate = new Date(datePart + 'T' + timePart);

    const newDate = new Date(originalDate.getTime());
    newDate.setDate(newDate.getDate() + daysToAdd);
    const newDateString = newDate.toISOString().slice(0, 10) + ' ' + timePart;

    return newDateString;
}

  isEndDateBeforeStartDate(): boolean {
    const startDate = this.bannerForm.get('startDate')?.value;
    const endDate = this.bannerForm.get('endDate')?.value;

    return startDate && endDate && new Date(startDate) > new Date(endDate);
  }

  isShowingOrderValid(): boolean {
    const showingOrderControl = this.bannerForm.get('showingOrder');
    return showingOrderControl?.valid || false;
  }

  getDropDowns() {
    forkJoin({
      // location: this.appSettingService.getAppSettingsDropDownByCode(1006),
      // bannerCategory: this.appSettingService.getAppSettingsDropDownByCode(1008),
      // bannerStatus: this.appSettingService.getAppSettingsDropDownByCode(1009),
      // actionCode: this.appSettingService.getAppSettingsDropDownByCode(1007),
      userTypeResponse: this.chargeService.getUserTypeDropDown().pipe(catchError(error => of(error))),
      scheduleTypeResponse: this.bannerService.getScheduleTypeList().pipe(catchError(error => of(error))),
      notificationTypeResponse: this.bannerService.getNotificationTypeDropDown().pipe(catchError(error => of(error))),
      linkedFeatureResponse: this.bannerService.getlinkedFeatureTypeDropDown().pipe(catchError(error => of(error)))
    }).subscribe({
      next: (res: any) => {
        // this.locationDropDown = [...res.location.data.settingsValue];
        // this.bannerCategoryDropDown = [...res.bannerCategory.data.settingsValue];
        // this.bannerStatusDropDown = [...res.bannerStatus.data.settingsValue];
        // this.actionCodeDropDown = [...res.actionCode.data.settingsValue];
        this.userTypes = [...res?.userTypeResponse.data, { code: 4, name: 'Both' }];
        this.schedulingDropdown = res?.scheduleTypeResponse.data;
        this.notificationTypes = [...res?.notificationTypeResponse.data ?? []];
        this.linkedFeatures = [...res?.linkedFeatureResponse.data ?? []];
        
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(err.error.responseCode, err.error.responseMessage);
        this.router.navigateByUrl("/admin/promotion-banner");
      }
    })
  }

  updateCountdown(value: any) {
    const content = value.replace(/(<([^>]+)>)/ig, '');
    let currentLength = content?.length ?? 0;
    this.remainingChars = this.maxLength - currentLength;
    if (currentLength > this.maxLength) {
      this.isLimitExceeded = true;
    }
    else {
      this.isLimitExceeded = false;
    }
  }

  BannerTitleCountdown(value: any) {
    const content = value.replace(/(<([^>]+)>)/ig, '');
    let currentLength = content.length;
    this.bannerTitleRemainingChars = this.bannerTitleMaxLength - currentLength;
  }

  updateCountdownPush(value: any) {
    let currentLength = value.length;
    this.remainingCharsPush = this.maxLength - currentLength;
  }

  getBannerInfo(id: string) {
    this.bannerService.details(id).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.bannerDetails = res.data;
          if(this.bannerDetails?.notificationType != 1) this.showOrderButton = true;
          if(res?.data?.frequencyDays) {
            this.getSelectedWeekDays(res.data.frequencyDays);
          }
          this.initializeForm();
          this.notificationType();
          this.bannerLocationRequired();
          this.recuringValidation(this.bannerDetails?.startDate, this.bannerDetails?.endDate);
          if(this.bannerForm?.value.imageOnly) this.isImageUploaded =  true;
        }
        else {
          this.alertService.showAlertMessage(res.responseCode, res.responseMessage);
          this.router.navigate(['/admin/promotion-banner']);
        }

      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err.error.responseMessage, err.error.responseCode);
        this.router.navigate(['/admin/promotion-banner']);
      }
    })

  }

  getSelectedWeekDays(data: any) {
    for(let x of data) {
      if (x === '7') {
        this.recuringWeekDaysColor[0] = !this.recuringWeekDaysColor[0];
      }
      else if (x === '1') {
        this.recuringWeekDaysColor[1] = !this.recuringWeekDaysColor[1];
      }
      else if (x === '2') {
        this.recuringWeekDaysColor[2] = !this.recuringWeekDaysColor[2];
      }
      else if (x === '3') {
        this.recuringWeekDaysColor[3] = !this.recuringWeekDaysColor[3];
      }
      else if (x === '4') {
        this.recuringWeekDaysColor[4] = !this.recuringWeekDaysColor[4];
      }
      else if (x === '5') {
        this.recuringWeekDaysColor[5] = !this.recuringWeekDaysColor[5];
      }
      else if (x === '6') {
        this.recuringWeekDaysColor[6] = !this.recuringWeekDaysColor[6];
      }
    }
  }

  initializeForm() {
    if (this.bannerDetails) {

      this.bannerForm = new FormGroup({
        id: new FormControl(this.bannerDetails?.id),
        notificationTitle: new FormControl(this.bannerDetails?.notificationTitle),
        notificationDescription: new FormControl(this.bannerDetails?.notificationDescription),
        bannerTitle: new FormControl(this.bannerDetails?.bannerTitle),
        description: new FormControl(this.bannerDetails?.description),
        imageOnly: new FormControl(this.bannerDetails?.imageOnly),
        bannerImage: new FormControl(this.bannerDetails?.bannerImage),
        // actionCode: new FormControl(this.bannerDetails?.actionCode, [Validators.required]),
        // actionUrl: new FormControl(this.bannerDetails?.actionUrl, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace, WhiteSpaceValidator.cannotContainSpaceInBewteenText]),
        // merchantUrl: new FormControl(this.bannerDetails?.merchantUrl, [Validators.required, WhiteSpaceValidator.cannotContainOnlySpace, WhiteSpaceValidator.cannotContainSpaceInBewteenText]),
        // bannerLocation: new FormControl(this.bannerDetails?.bannerLocation?.split(','), [Validators.required]),
        // promotionalBannerCategory: new FormControl(this.bannerDetails?.promotionalBannerCategory, [Validators.required]),
        isActive: new FormControl(this.bannerDetails?.isActive, [Validators.required]),
        startDate: new FormControl(this.convertTo12HourFormat(this.bannerDetails?.startDate), [Validators.required]),
        endDate: new FormControl(this.convertTo12HourFormat(this.bannerDetails?.endDate), [Validators.required]),
        userType: new FormControl(this.bannerDetails?.userTypeCode, [Validators.required]),
        notificationType: new FormControl(this.bannerDetails?.notificationType, [Validators.required]),
        linkedFeatureCode: new FormControl(this.bannerDetails?.linkedFeatureCode, [Validators.required]),
        linkedUrl: new FormControl(this.bannerDetails?.linkedUrl),
        showingOrder: new FormControl(this.bannerDetails?.showingOrder, [Validators.required, Validators.min(1)]),
        bannerLocation: new FormControl(this.bannerDetails?.bannerLocation),
        // isNeededPushNotification: new FormControl(this.bannerDetails?.isNeededPushNotification),
        fileSource: new FormControl(null),
        schedulerType: new FormControl(this.bannerDetails?.schedulerType, [Validators.required]),
        frequencyType: new FormControl(this.bannerDetails?.frequencyType),
        frequencyRate: new FormControl(this.bannerDetails?.frequencyRate),
      })
    } else {
      // this.bannerForm.get('isActive').patchValue(true);
    }
  }

  onFiledSourceChange(event: any) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];

      // Check file size - max 2MB
      const maxSize = 2 * 1024 * 1024; // 2MB in bytes
      if (file.size >= maxSize) {
        this.isImageUploaded = false;
        this.alertService.showCommonAlertMessage(
          'Image size exceeds maximum limit of 2MB. Please upload a smaller image.',
          'error'
        );
        
        this.bannerForm.value.fileSource = null;
        const inputElement = document.getElementById(
          'bannerImage'
        ) as HTMLInputElement;
        if (inputElement) {
          inputElement.value = '';
        }
        return;
      }


      const img = new Image();
      const reader = new FileReader();
  
      reader.onload = (e: any) => {
        img.src = e.target.result;
        img.onload = () => {
          const width = img.width;
          const height = img.height;
          const expectHeight1 = Math.ceil(width / 0.69);
          const expectHeight2 = Math.floor(width / 0.69);

          const expectedHeight3 = Math.ceil(height * (16/9));
          const expectedHeight4 = Math.floor(height * (16/9));

          if (this.bannerForm?.value.imageOnly && (height > expectHeight1 || height < expectHeight2) ) {
            this.alertService.showCommonAlertMessage('Image ratio should be 0.69:1', 'error');
            if(this.bannerForm?.value.imageOnly) this.isImageUploaded = false;
          } else if(!this.bannerForm?.value.imageOnly && (width > expectedHeight3 || width < expectedHeight4)) {
            this.alertService.showCommonAlertMessage('Image ratio should be 16:9', 'error');
          } else {
            this.image = file;
            const formData = new FormData();
            formData.append("file", this.image);
            this.fileService.public(formData).subscribe({
              next: (res: any) => {
                this.bannerForm?.patchValue({
                  bannerImage: res.body.data
                });
                this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
                if(this.bannerForm?.value.imageOnly) this.isImageUploaded = true;
              },
              error: (err: any) => {
                this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
                if(this.bannerForm?.value.imageOnly) this.isImageUploaded = false;
              }
            });
          }
        };
      };
  
      reader.readAsDataURL(file);
    }
  }
  

  getUserTypeLabel(userTypeCode: number): string {
    switch (userTypeCode) {
      case 1:
        return "Customer";
      case 2:
        return "Merchant";
      case 4:
        return "Both";
      default:
        return "Unknown";
    }
  }


  getlinkedFeatureLabel(Code: any) {
    return this.linkedFeatures.find(item => item.featureCode === Code)?.featureName ?? "Unknown";
  } 

  getNotificationTypeLabel(Code: any) {
    return this.notificationTypes.find(item => item.notificationTypeCode === Code)?.notificationTypeValue ?? "Unknown";
  }

  getNotificationLocationType(Code: any) {
    return this.notificationLocationOptions.find(item => item.value === Code)?.name ?? "Unknown";
  }

  loadData(data: any) {
    this.previousData = {
      userType: this.getUserTypeLabel(this.bannerDetails?.userTypeCode),
      notificationType: this.getNotificationTypeLabel(this.bannerDetails?.notificationType),
      linkedFeatureType: this.getlinkedFeatureLabel(this.bannerDetails?.linkedFeatureCode),
      linkedUrl: this.bannerDetails?.linkedUrl,
      notificationTitle: this.bannerDetails?.notificationTitle,
      notificationDescription: this.bannerDetails?.notificationDescription,
      imageOnlyBanner: this.bannerDetails?.imageOnly,
      bannerTitle: this.bannerDetails?.bannerTitle,
      description: this.bannerDetails?.description,
      bannerImage: this.bannerDetails?.bannerImage,
      isActive: this.bannerDetails?.isActive,
      scheduleType: this.getScheduleTypeName(this.bannerDetails?.schedulerType),
      startDate: this.bannerDetails?.startDate,
      endDate: this.bannerDetails?.endDate,
      showingOrder: this.bannerDetails?.showingOrder,
      notificationLocation: this.getNotificationLocationType(this.bannerDetails?.bannerLocation),
      isNeededPushNotification: this.bannerDetails?.isNeededPushNotification,
    };

    if(this.bannerDetails?.schedulerType === 3) {
      this.previousData.scheduleType = `{ ${this.getScheduleTypeName(this.bannerDetails?.schedulerType)} }  `;
      this.previousData.scheduleType += `{ Repeat Every: ${this.getFrequencyTypeName(this.bannerDetails.frequencyType)} }  `;
      if(this.bannerDetails?.frequencyRate) this.previousData.scheduleType += `{ Recuring Day: ${this.bannerDetails.frequencyRate} }  `;
      else this.previousData.scheduleType += `{ Recuring Week Days: ${this.getWeekDays(this.bannerDetails?.frequencyDays)} }  `;
    } else this.previousData.scheduleType = this.getScheduleTypeName(this.bannerDetails?.schedulerType);

    this.updatedData = {
      userType: this.getUserTypeLabel(this.bannerForm?.value.userType),
      notificationType: this.getNotificationTypeLabel(this.bannerForm?.value.notificationType),
      linkedFeatureType: this.getlinkedFeatureLabel(this.bannerForm?.value.linkedFeatureCode),
      linkedUrl: this.bannerForm?.value.linkedUrl,
      notificationTitle: this.bannerForm?.value.notificationTitle,
      notificationDescription: this.bannerForm?.value.notificationDescription,
      imageOnlyBanner: this.bannerForm?.value.imageOnly,
      bannerTitle: this.bannerForm?.value.bannerTitle,
      description: this.bannerForm?.value.description,
      bannerImage: this.bannerForm?.value.bannerImage,
      isActive: this.bannerForm?.value.isActive,
      scheduleType: this.getScheduleTypeName(this.bannerForm?.value.schedulerType),

      startDate: this.bannerForm?.value.startDate,
      endDate: this.bannerForm?.value.endDate,
      showingOrder: this.bannerForm?.value.showingOrder,
      notificationLocation: this.bannerForm?.value.bannerLocation === null ? null : this.getNotificationLocationType(this.bannerForm?.value.bannerLocation),
      isNeededPushNotification: this.bannerForm?.value.isNeededPushNotification,
    };

    if(this.bannerForm?.value?.schedulerType === 3) {
      this.updatedData.scheduleType = `{ ${this.getScheduleTypeName(this.bannerForm?.value?.schedulerType)} }  `;
      this.updatedData.scheduleType += `{ Repeat Every: ${this.getFrequencyTypeName(this.bannerForm?.value?.frequencyType)} }  `;
      if(this.bannerForm?.value?.frequencyType === 1) this.updatedData.scheduleType += `{ Recuring Day: ${this.bannerForm?.value?.frequencyRate} }  `;
      else this.updatedData.scheduleType += `{ Recuring Week Days: ${this.getWeekDays(data)} }  `;
    } else this.updatedData.scheduleType = this.getScheduleTypeName(this.bannerForm?.value?.schedulerType);


    this.displayData = JSON.stringify(this.updatedData);
  }

  getWeekDays(data: any) {
    for(let i = 0; i < data.length; i++) {
      data[i] = this.recuringWeekDaysResponse.get(data[i]);
    }
    return data;
  }

  getScheduleTypeName(data: any) {
    return this.schedulingDropdown.find((value: any) => value.scheduleTypeCode === data)?.scheduleTypeName
  }

  getFrequencyTypeName(data: any) {
    return this.repeatDropdown.find((value: any) => value.value === data)?.name
  }
  
  submit() {
    delete this.bannerForm?.value['fileSource'];
    // this.bannerForm?.get('bannerLocation')?.value.join(',')
    // this.bannerForm?.get('startDate').setValue(startDate);
    // this.bannerForm?.get('endDate').setValue(endDate);
    this.bannerForm?.get('startDate').setValue(this.convertTo24HourFormat(this.bannerForm?.value.startDate));
    this.bannerForm?.get('endDate').setValue(this.convertTo24HourFormat(this.bannerForm?.value.endDate));

    if(this.bannerForm?.value?.notificationType == 1) {
      this.bannerForm?.get('showingOrder').setValue(null);
    }

    if(this.bannerForm?.value?.schedulerType != 3) {
      this.bannerForm?.get('frequencyType').setValue(null);
      this.bannerForm?.get('frequencyRate').setValue(null);
    }

    if(this.bannerForm?.value?.frequencyType != 1) {
      this.bannerForm?.get('frequencyRate').setValue(null);
    }
    if(this.bannerForm?.value.imageOnly) {
      this.bannerForm?.get('bannerTitle').setValue(null);
      this.bannerForm?.get('description')?.setValue(null);
      this.bannerForm?.get('bannerLocation')?.setValue(null);
    }

    let payload = { ...this.bannerForm?.value };
    const RecuringWeekDaysData = this.getRecuringWeekDaysData();
    payload.frequencyDays = RecuringWeekDaysData;
    let temp = JSON.stringify(RecuringWeekDaysData);
    temp = JSON.parse(temp);
    this.loadData(temp);

    if(this.bannerForm?.value?.schedulerType != 3 || this.bannerForm?.value?.frequencyType != 2) {
      payload.frequencyDays = null;
    }


    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(this.previousData, this.updatedData);

      if (this.remarksDetails.startsWith('F')) {
        this.bannerService.edit(payload, this.displayData, this.remarksDetails).subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
            this.router.navigate(['/admin/promotion-banner'])
          },
          error: (err: any) => {
            this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
          }
        })
      } else {
        this.alertService.showCommonAlertMessage("You haven't made any changes");
      }
    } else {
      this.remarksDetails = "New data has been created";
      this.bannerService.create(payload, this.displayData, this.remarksDetails).subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(res.body.responseMessage, res.body.responseCode);
          this.router.navigate(['/admin/promotion-banner'])
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
        }
      })
  
    }

  }

  getRecuringWeekDaysData() {
    let weekDays = [];
    for(let i = 0; i < 7; i++) {
      if(this.recuringWeekDaysColor[i]) {
        if(i==0) weekDays.push('7');
        if(i==1) weekDays.push('1');
        if(i==2) weekDays.push('2');
        if(i==3) weekDays.push('3');
        if(i==4) weekDays.push('4');
        if(i==5) weekDays.push('5');
        if(i==6) weekDays.push('6');
      }
    }
    return weekDays;
  }

  changeFormat(date: string) {
    const [datePart, time, ampm] = date.split(' ');
    const [hours, minutes] = time.split(':');
    let hours24 = parseInt(hours, 10);
    if (ampm === 'PM' && hours24 !== 12) {
        hours24 = hours24 + 12;
    } else if (ampm === 'AM' && hours24 === 12) {
        hours24 = 0;
    }
    const formattedHours = String(hours24).padStart(2, '0');
    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedDate = `${datePart} ${formattedHours}:${formattedMinutes}:00`;

    return formattedDate;
  }

  change12hourFormat(date: string) {
    const [datePart, timePart] = date.split(' ');
    const [hours, minutes] = timePart.split(':').map(part => parseInt(part, 10));
    const meridiem = hours >= 12 ? 'PM' : 'AM';

    let hours12 = hours % 12;
    hours12 = hours12 === 0 ? 12 : hours12;

    const formattedTime = `${hours12}:${minutes.toString().padStart(2, '0')} ${meridiem}`;

    const finalDate = `${datePart} ${formattedTime}`
    return finalDate;
  }

  changeColor(index: any) {
    this.recuringWeekDaysColor[index] = this.recuringWeekDaysColor[index] === true ? false : true;
    
    this.setWeekDaysValidation();
  }

  setWeekDaysValidation() {
    let flag = false;
    for(let i = 1; i < 8; i++) {
      if(this.recuringWeekDaysColor[i - 1] && !this.checkDays[i]) {
        flag = true;
        break;
      }
    }
    if(flag) this.weekDaysValidation = true;
    else this.weekDaysValidation = false;
  }

  disableEnableCreateButton() {
    let flag = false;
    if(this.bannerForm?.value?.schedulerType === 3) {
      if(this.bannerForm?.value?.frequencyType === 1) {
        if(!this.bannerForm?.value?.frequencyRate) flag = true;
      }
      else if(this.bannerForm?.value?.frequencyType === 2) {
        let temp = false;
        for(let value of this.recuringWeekDaysColor) {
          if(value) {
            temp = true;
            break;
          }
        }
        if(!temp) flag = true;
      } else {
        flag = true;
      }
    }
    if(flag) this.makeDisableEnableCreateButton = true;
    else this.makeDisableEnableCreateButton = false;

    if(this.bannerForm?.value?.frequencyType === 2 || this.bannerForm?.value?.schedulerType != 3) {
      this.bannerForm.get('frequencyRate').setValue(null);
      this.bannerForm.get('frequencyRate')?.setErrors(null)
    }
  }

  previousState(): void {
    window.history.back();
  }

  setRequiredValidator(controlName: string, isRequired: boolean): void {
    const control: AbstractControl = this.bannerForm.get(controlName);

    if (control) {
      isRequired ? control.setValidators([Validators.required]) : control.clearValidators();
    }
    control.updateValueAndValidity();
  }

  convertTo24HourFormat(timeString: string): string {
    const date = new Date(timeString);
    if (isNaN(date.getTime())) return '';

    const formattedTime = this.datePipe.transform(date, 'yyyy-MM-dd HH:mm:ss');
    return formattedTime ?? '';
  }

  convertTo12HourFormat(dateTimeString: string): string {
    const date = new Date(dateTimeString);
    if (isNaN(date.getTime())) return '';

    const formattedDate = this.datePipe.transform(date, 'yyyy-MM-dd hh:mm:ss a');
    return formattedDate ?? '';
  }

  notificationType() {
    const showingOrderControl = this.bannerForm.get('showingOrder');
    const bannerLocationControl = this.bannerForm.get('bannerLocation');
    if(this.bannerForm?.value?.notificationType == 1) {
      showingOrderControl.clearValidators();
      showingOrderControl.updateValueAndValidity();
      bannerLocationControl.clearValidators();
      bannerLocationControl.updateValueAndValidity();
      this.showOrderButton = this.showRequiredIcon = false;
    } else {
      showingOrderControl.setValidators([Validators.required]);
      showingOrderControl.updateValueAndValidity();
      this.showOrderButton = true;
      if(!this.bannerForm?.value.imageOnly) {
        bannerLocationControl.setValidators([Validators.required]);
        bannerLocationControl.updateValueAndValidity();
        this.showRequiredIcon = true;
      }
    }
  }
  bannerLocationRequired() {
    const bannerLocationControl = this.bannerForm.get('bannerLocation');
    if(!this.bannerForm?.value.imageOnly && this.bannerForm?.value?.notificationType !== 1) {
      bannerLocationControl.setValidators([Validators.required]);
      bannerLocationControl.updateValueAndValidity();
      this.showRequiredIcon = true;
    } else {
      bannerLocationControl.clearValidators();
      bannerLocationControl.updateValueAndValidity();
    }
    if(this.bannerForm?.value.imageOnly) {
      this.imageRequiredIcon = true;
    } else {
      this.imageRequiredIcon = false;
    }
  }
}
