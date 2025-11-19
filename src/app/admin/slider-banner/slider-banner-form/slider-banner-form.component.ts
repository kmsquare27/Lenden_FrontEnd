import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Editor, Toolbar } from 'ngx-editor';
import { catchError, forkJoin, of } from 'rxjs';
import { FileService } from 'src/app/core/services/file.service';
import { TempRequestService } from 'src/app/core/services/temp-request.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { CommonService } from 'src/app/shared/services/common.service';
import { AppsettingsService } from '../../application-settings/appsettings.service';
import {
  ISliderBannerForm,
  linkedFeatureResponse,
} from '../slider-banner.model';
import { SliderBannerService } from '../slider-banner.service';

@Component({
  selector: 'app-slider-banner-form',
  templateUrl: './slider-banner-form.component.html',
  styleUrls: ['./slider-banner-form.component.scss'],
})
export class SliderBannerFormComponent implements OnInit {
  roles: any[] = [];
  bannerForm: FormGroup | any;
  bannerDetails: ISliderBannerForm | any;
  locationDropDown: any[] = [];
  bannerCategoryDropDown: any[] = [];
  bannerStatusDropDown: any[] = [];
  actionCodeDropDown: any[] = [];
  image: any;
  isEditMode: boolean = false;

  // Single source of truth for user types
  userTypes = [
    { label: 'Customer', value: 1 },
    { label: 'Merchant', value: 2 },
    { label: 'Agent', value: 3 },
    { label: 'Distributor', value: 4 },
    { label: 'DSO', value: 5 },
    { label: 'Self', value: 6 },
    { label: 'Admin', value: 7 },
    { label: 'Personal Retail A/C', value: 8 },
    { label: 'Unregistered User', value: -1 },
  ];

  queryModel: any;
  maxDate: any = new Date();
  minDate: any = new Date();
  maxLength: number = 256;
  remainingChars: number = this.maxLength;
  remainingCharsPush: number = this.maxLength;
  isLimitExceeded: boolean = false;
  showRemainingChars: boolean = false;
  showRemainingCharsPush: boolean = false;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;
  schedulingDropdown: any;
  selectedScheduleTypeCode: any;
  isImageUploaded: boolean = false;
  repeatDropdown = [
    { value: 1, name: 'Day' },
    { value: 2, name: 'Week' },
  ];
  status = [
    { value: true, name: 'Active' },
    { value: false, name: 'Inactive' },
  ];
  recuringWeekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  recuringWeekDaysColor: boolean[] = new Array(10).fill(false);
  makeDisableEnableCreateButton: boolean = false;
  linkedFeatures!: linkedFeatureResponse[];
  editor: Editor | any;
  editor2: Editor | any;
  toolbar: Toolbar = [
    ['bold', 'italic'],
    ['underline'],
    ['ordered_list', 'bullet_list'],
    ['text_color', 'background_color'],
    ['align_left', 'align_center', 'align_right'],
  ];

  makerPermissionCreate: boolean = false;
  makerPermissionUpdate: boolean = false;
  imageChanged: boolean = false;
  fileServer: any;
  updatedImage: any;

  constructor(
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private bannerService: SliderBannerService,
    private router: Router,
    private alertService: AlertService,
    private fileService: FileService,
    private appSettingService: AppsettingsService,
    private commonService: CommonService,
    private tempRequestService: TempRequestService,
    private datePipe: DatePipe
  ) {}

  ngOnInit(): void {
    this.editor = new Editor({ inputRules: true });
    this.editor2 = new Editor();
    this.getDropDowns();

    const id = this.activatedRoute?.snapshot?.params['id'] || null;
    if (id != null) {
      this.getBannerInfo(id);
      this.isEditMode = true;
    }
    this.initializeForm();
  }

  getStatus(value: any) {
    return this.status.find((el) => el.value == value)?.name ?? '';
  }

  setMinMaxDate() {
    const startDate = this.bannerForm.get('startDate')?.value;
    const endDate = this.bannerForm.get('endDate')?.value;

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      this.bannerForm.get('endDate')?.setErrors({ invalidEndDate: true });
    } else {
      this.bannerForm.get('endDate')?.setErrors(null);
    }
  }

  isEndDateBeforeStartDate(): boolean {
    const startDate = this.bannerForm.get('startDate')?.value;
    const endDate = this.bannerForm.get('endDate')?.value;

    return startDate && endDate && new Date(startDate) > new Date(endDate);
  }

  bannerOrderValidator() {
    return (control: any) => {
      const value = control.value;
      if (value === null || value === undefined || value === '') {
        return null; // Let required validator handle empty values
      }
      if (isNaN(value) || value <= 0) {
        return { invalidBannerOrder: true };
      }
      return null;
    };
  }

  getDropDowns() {
    forkJoin({
      scheduleTypeResponse: this.bannerService
        .getScheduleTypeList()
        .pipe(catchError((error) => of(error))),
      linkedFeatureResponse: this.bannerService
        .getlinkedFeatureTypeDropDown()
        .pipe(catchError((error) => of(error))),
    }).subscribe({
      next: (res: any) => {
        this.schedulingDropdown = res?.scheduleTypeResponse.data;
        this.schedulingDropdown = this.schedulingDropdown.filter(
          (item: any) => item.scheduleTypeCode !== 3
        );
        this.linkedFeatures = [...(res?.linkedFeatureResponse.data ?? [])];
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(
          err.error.responseCode,
          err.error.responseMessage
        );
        this.router.navigateByUrl('/admin/slider-banner');
      },
    });
  }

  updateCountdownPush(value: any) {
    let currentLength = value.length;
    this.remainingCharsPush = this.maxLength - currentLength;
  }

  getBannerInfo(id: string) {
    this.bannerService.sliderBannerDetails(id).subscribe({
      next: (res: any) => {
        if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.bannerDetails = res.body.data;
          this.updateForm(this.bannerDetails);
          this.fileServer = this.getBaseUrl(
            this.bannerDetails?.bannerImage,
            '/api/v1/'
          );
        } else {
          this.alertService.showAlertMessage(
            res.body.responseCode,
            res.body.responseMessage
          );
          this.router.navigate(['/admin/slider-banner']);
        }
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(
          err.error.responseMessage,
          err.error.responseCode
        );
        this.router.navigate(['/admin/slider-banner']);
      },
    });
  }

  getBaseUrl(url: string, segment: string): string {
    const index = url.indexOf(segment);
    if (index === -1) {
      return url;
    }
    console.log(url.substring(0, index));
    return url.substring(0, index);
  }

  initializeForm() {
    this.bannerForm = this.fb.group({
      id: '',
      bannerTitle: ['', Validators.required],
      bannerImage: ['', Validators.required],
      schedulerType: ['', Validators.required],
      isActive: [true, Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      userType: ['', Validators.required],
      linkedFeatureCode: ['', Validators.required],
      bannerUrl: [''],
      bannerOrder: ['', [Validators.required, this.bannerOrderValidator()]],
      bgColorCode: ['', Validators.required],
      fileSource: new FormControl(null),
    });
  }

  updateForm(details: any) {
    this.bannerForm.patchValue({
      id: details?.id,
      bannerTitle: details.bannerTitle,
      bannerImage: details?.bannerImage,
      startDate: details?.startDate,
      schedulerType: details?.schedulerType,
      isActive: details?.isActive,
      endDate: details?.endDate,
      userType: details?.userType,
      linkedFeatureCode: details?.linkedFeatureCode,
      bannerUrl: details?.bannerUrl,
      bannerOrder: details?.bannerOrder,
      bgColorCode: details?.bgColorCode,
    });
  }

  onSchedulingTypeChange(event: any) {
    this.selectedScheduleTypeCode = event.value;
  }

  onFiledSourceChange(event: any) {
    this.imageChanged = true;
    if (event?.target?.files?.length > 0) {
      let file = event.target.files[0];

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

      const reader = new FileReader();
      reader.onload = (e: any) => {
        const img = new Image();
        img.src = e.target.result;
        img.onload = () => {
          const requiredAspectRatio = 3.28;
          const imageAspectRatio = img.width / img.height;
          console.log(imageAspectRatio);
          const isValidSize =
            Math.abs(imageAspectRatio - requiredAspectRatio) < 0.03;
          if (isValidSize) {
            this.image = e.target.result;
            this.isImageUploaded = true;
            const formData = new FormData();
            formData.append('file', file);
            this.fileService.public(formData).subscribe({
              next: (res: any) => {
                if (res.body.data) {
                  this.bannerForm?.patchValue({
                    bannerImage: res.body.data,
                  });
                  this.updatedImage = this.fileServer + res.body.data;
                }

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
            this.isImageUploaded = false;
            this.alertService.showCommonAlertMessage(
              'Invalid image. Please upload an image with aspect ratio 3.28 : 1.',
              'error'
            );

            this.bannerForm.value.fileSource = null;

            const inputElement = document.getElementById(
              'bannerImage'
            ) as HTMLInputElement;
            if (inputElement) {
              inputElement.value = '';
            }
          }
        };
      };
      reader.readAsDataURL(file);
    }
  }

  getUserTypeLabel(userTypeCode: number): string {
    switch (userTypeCode) {
      case 1:
        return 'Customer';
      case 2:
        return 'Merchant';
      case 3:
        return 'Agent';
      case 4:
        return 'Distributor';
      case 5:
        return 'Dsr';
      case 6:
        return 'Self';
      case 7:
        return 'Admin';
      default:
        return 'Unknown';
    }
  }

  getlinkedFeatureLabel(Code: any) {
    return (
      this.linkedFeatures.find((item) => item.featureCode === Code)
        ?.featureName ?? 'Unknown'
    );
  }

  loadData() {
    this.previousData = {
      id: this.bannerDetails?.id,
      userType: this.getUserTypeLabel(this.bannerDetails?.userType),
      linkedFeatureName: this.getlinkedFeatureLabel(
        this.bannerDetails?.linkedFeatureCode
      ),
      bannerUrl: this.bannerDetails?.bannerUrl,
      bannerTitle: this.bannerDetails?.bannerTitle,
      bannerImage: this.bannerDetails?.bannerImage,
      isActive: this.bannerDetails?.isActive,
      schedulerType: this.getScheduleTypeName(
        this.bannerDetails?.schedulerType
      ),
      startDate: this.bannerDetails?.startDate,
      endDate: this.bannerDetails?.endDate,
      bannerOrder: this.bannerDetails?.bannerOrder,
      bgColorCode: this.bannerDetails?.bgColorCode,
    };

    this.updatedData = {
      id: this.bannerForm?.value?.id,
      userType: this.getUserTypeLabel(this.bannerForm?.value.userType),
      linkedFeatureName: this.getlinkedFeatureLabel(
        this.bannerForm?.value.linkedFeatureCode
      ),
      bannerUrl: this.bannerForm?.value.bannerUrl,
      bannerTitle: this.bannerForm?.value.bannerTitle,
      bannerImage: this.bannerForm?.value.bannerImage,
      isActive: this.bannerForm?.value.isActive,
      schedulerType: this.getScheduleTypeName(
        this.bannerForm?.value.schedulerType
      ),
      startDate: this.bannerForm?.value.startDate,
      endDate: this.bannerForm?.value.endDate,
      bannerOrder: this.bannerForm?.value.bannerOrder,
      bgColorCode: this.bannerForm?.value.bgColorCode,
    };
    delete this.updatedData.id;
    if (this.updatedData.bannerUrl === '') delete this.updatedData.bannerUrl;
    this.displayData = JSON.stringify(this.updatedData);
  }

  getScheduleTypeName(data: any) {
    return this.schedulingDropdown.find(
      (value: any) => value.scheduleTypeCode === data
    )?.scheduleTypeName;
  }

  getFrequencyTypeName(data: any) {
    return this.repeatDropdown.find((value: any) => value.value === data)?.name;
  }

  update() {
    this.loadData();
    this.remarksDetails = this.tempRequestService.compareChanges(
      this.previousData,
      this.updatedData
    );

    let payload = { ...this.bannerForm?.value };

    let payloadForValidateUpdate = { ...this.bannerForm?.value };
    // delete payloadForValidateUpdate.id;
    delete payloadForValidateUpdate.fileSource;

    if (!payloadForValidateUpdate.linkedFeatureCode) {
      payloadForValidateUpdate.linkedFeatureCode = '';
    }

    this.bannerService.makerPreValidation(payloadForValidateUpdate).subscribe({
      next: (res: any) => {
        if (res.data.response === true) {
          this.makerPermissionUpdate = res.data.response;
          console.log(this.makerPermissionUpdate);

          // let mes = res.data.message;
          // mes = mes.replace(/\./g, ' ');
          // mes = mes.replace(/\b\w/g, function(char: string) { return char.toUpperCase(); });

          // this.alertService.showSuccessMessage(mes, "Success");

          if (this.makerPermissionUpdate === true) {
            if (this.remarksDetails?.startsWith('F')) {
              this.bannerService
                .update(payload, this.displayData, this.remarksDetails)
                .subscribe({
                  next: (res: any) => {
                    this.alertService.showCommonAlertMessage(
                      res.body.responseMessage,
                      res.body.responseCode
                    );
                    this.router.navigate(['/admin/slider-banner']);
                  },
                  error: (err: any) => {
                    // this.alertService.showCommonAlertMessage(err.error.responseMessage, err.error.responseCode);
                  },
                });
            } else {
              this.alertService.showCommonAlertMessage(
                "You haven't made any changes"
              );
            }
          } else {
            this.alertService.showCommonAlertMessage(
              'Enter Valid Data',
              'Error'
            );
          }
        } else {
          this.alertService.showCommonAlertMessage(res.data.message, 'Error');
        }
      },
      error: (err: any) => {
        if (err.status === 400) {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            'Error'
          );
        } else {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        }
      },
    });
  }

  create() {
    // Mark all form controls as touched to show validation errors
    this.markFormGroupTouched(this.bannerForm);

    // Check if form is valid before proceeding
    if (this.bannerForm.invalid) {
      this.alertService.showAlertMessage(
        'Please fill all required fields correctly',
        'error'
      );
      return;
    }

    let payload = { ...this.bannerForm?.value };

    this.loadData();

    this.remarksDetails = 'New data has been created';

    let payloadforValidateCreate = { ...this.bannerForm?.value };
    delete payloadforValidateCreate.id;
    delete payloadforValidateCreate.fileSource;

    this.bannerService.makerPreValidation(payloadforValidateCreate).subscribe({
      next: (res: any) => {
        if (res.data.response === true) {
          this.makerPermissionCreate = res.data.response;
          // let mes = res.data.message;

          // mes = mes.replace(/\./g, ' ');
          // mes = mes.replace(/\b\w/g, function(char: string) { return char.toUpperCase(); });

          // this.alertService.showSuccessMessage(mes, "Success");

          if (this.makerPermissionCreate === true) {
            this.bannerService
              .create(payload, this.displayData, this.remarksDetails)
              .subscribe({
                next: (res: any) => {
                  this.alertService.showCommonAlertMessage(
                    res.body.responseMessage,
                    res.body.responseCode
                  );
                  this.router.navigate(['/admin/slider-banner']);
                },
                error: (err: any) => {
                  this.alertService.showCommonAlertMessage(
                    err.error.responseMessage,
                    err.error.responseCode
                  );
                },
              });
          } else {
            this.alertService.showCommonAlertMessage(
              'Enter Valid Data',
              'Error'
            );
          }
        } else {
          this.alertService.showCommonAlertMessage(res.data.message, 'Error');
        }
      },
      error: (err: any) => {
        if (err.status === 400) {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            'Error'
          );
        } else {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        }
      },
    });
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
    const [hours, minutes] = timePart
      .split(':')
      .map((part) => parseInt(part, 10));
    const meridiem = hours >= 12 ? 'PM' : 'AM';

    let hours12 = hours % 12;
    hours12 = hours12 === 0 ? 12 : hours12;

    const formattedTime = `${hours12}:${minutes
      .toString()
      .padStart(2, '0')} ${meridiem}`;

    const finalDate = `${datePart} ${formattedTime}`;
    return finalDate;
  }

  changeColor(index: any) {
    this.recuringWeekDaysColor[index] =
      this.recuringWeekDaysColor[index] === true ? false : true;
  }

  previousState(): void {
    window.history.back();
  }

  setRequiredValidator(controlName: string, isRequired: boolean): void {
    const control: AbstractControl = this.bannerForm.get(controlName);

    if (control) {
      isRequired
        ? control.setValidators([Validators.required])
        : control.clearValidators();
    }
    control.updateValueAndValidity();
  }

  convertTo24HourFormat(timeString: string): string {
    const date = new Date(timeString);
    if (isNaN(date.getTime())) return '';

    const formattedTime = this.datePipe.transform(date, 'yyyy-MM-dd HH:mm:ss');
    return formattedTime ?? '';
  }

  markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();

      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}
