import { TempRequestService } from './../../../core/services/temp-request.service';
import { HttpResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { FileService } from 'src/app/core/services/file.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { LanguageService } from '../language.service';

@Component({
    selector: 'app-language-form',
    templateUrl: './language-form.component.html',
    styleUrls: ['./language-form.component.scss'],
    standalone: false
})
export class LanguageFormComponent {
  languageForm: FormGroup | any;
  language: any;
  isSaving = false;
  isEditMode = false;
  image: any;
  userType: any;
  previousData: any;
  updatedData: any;
  displayData: any;
  remarksDetails: any;

  constructor(
    private router: Router,
    private fb: FormBuilder,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private fileService: FileService,
    private languageService: LanguageService,
    private tempRequestService: TempRequestService
  ) {}

  ngOnInit(): void {
    const id = this.activatedRoute.snapshot.params['id'];
    this.userType = this.activatedRoute.snapshot.params['type'];
    if (id) {
      this.isEditMode = true;
      this.getDetails(id);
    }

    this.init();
  }

  init() {
    this.languageForm = this.fb.group({
      id: [],
      name: ['', Validators.required],
      code: ['', Validators.required],
      flag: ['', Validators.required],
      localeMessage: [''],
      bilingualVersion: ['', Validators.required],
      bilingualData: ['', Validators.required],
      backgroundImage: ['', Validators.required],
    });
  }

  getDetails(id: string | any): void {
    this.languageService.find(id, this.userType).subscribe({
      next: (res: any) => {
        this.language = res.body.data;

        this.updateForm(this.language);
      },
      error: (err: any) => {
        this.alertService.showErrorMessage(err);
      },
    });
  }
  updateForm(language: any) {
    this.languageForm.patchValue(language);
    this.languageForm.patchValue({
      flag: this.language.flag,
      backgroundImage: this.language.backgroundImage,
    });
  }

  onFiledSourceChange(event: any, formControl: string) {
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      this.image = file;
      const formData = new FormData();
      formData.append('file', this.image);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          if (res.body.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
            this.languageForm?.patchValue({
              [formControl]: res.body.data,
            });
          } else {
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

  loadData() {
    this.previousData = {
      userType: this.userType,
      name: this.language?.name,
      code: this.language?.code,
      flag: this.language?.flag,
      localeMessage: this.language?.localeMessage,
      bilingualVersion: this.language?.bilingualVersion,
      bilingualData: this.language?.bilingualData,
      backgroundImage: this.language?.backgroundImage,
    };

    this.updatedData = {
      userType: this.userType,
      name: this.languageForm?.value.name,
      code: this.languageForm?.value.code,
      flag: this.languageForm?.value.flag,
      localeMessage: this.languageForm?.value.localeMessage,
      bilingualVersion: this.languageForm?.value.bilingualVersion,
      bilingualData: this.languageForm?.value.bilingualData,
      backgroundImage: this.languageForm?.value.backgroundImage,
    };

    this.displayData = JSON.stringify(this.updatedData);
  }

  submit() {
    this.loadData();
    if (this.isEditMode) {
      this.remarksDetails = this.tempRequestService.compareChanges(
        this.previousData,
        this.updatedData
      );

      if (this.remarksDetails.startsWith('F')) {
        this.languageService
          .update(
            this.languageForm?.value,
            this.userType,
            this.displayData,
            this.remarksDetails
          )
          .subscribe({
            next: (res: any) => {
              this.alertService.showCommonAlertMessage(
                res.body.responseMessage,
                res.body.responseCode
              );
              this.router.navigate(['/admin', 'language', this.userType]);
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
          "You haven't made any changes"
        );
      }
    } else {
      this.remarksDetails = 'New data has been created';
      delete this.languageForm?.value.id;
      this.languageService
        .create(
          this.languageForm?.value,
          this.userType,
          this.displayData,
          this.remarksDetails
        )
        .subscribe({
          next: (res: any) => {
            this.alertService.showCommonAlertMessage(
              res.body.responseMessage,
              res.body.responseCode
            );
            this.router.navigate(['/admin', 'language', this.userType]);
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

  previousState(): void {
    window.history.back();
  }
}
