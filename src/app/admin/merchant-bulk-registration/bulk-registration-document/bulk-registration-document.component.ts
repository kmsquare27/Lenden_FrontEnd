import { Component, ViewChild } from '@angular/core';
import {
  FormGroup,
  FormControl,
  Validators,
  FormBuilder,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FileService } from 'src/app/core/services/file.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MerchantBulkRegistrationService } from '../merchant-bulk-registration.service';
import { MessageService } from 'primeng/api';
import { FileUpload } from 'primeng/fileupload';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';

interface UploadEvent {
  originalEvent: Event;
  files: File[];
}

@Component({
    selector: 'app-bulk-registration-document',
    templateUrl: './bulk-registration-document.component.html',
    styleUrls: ['./bulk-registration-document.component.scss'],
    standalone: false
})
export class BulkRegistrationDocumentComponent {
  @ViewChild('fileUpload') fileUpload!: FileUpload;
  addDocumentForm: FormGroup | any;
  eventFiles: any[] = [];
  documentRequests: any[] = [];
  userIdentity: any;
  displayData: any;
  remarksDetails: any;
  num = 0;
  uploaded: any;

  fileNameList: any = [];
  merchantReqDetails: any;
  accountType: any;
  imageName: any;
  imageType: any;
  othersImageType: any;
  disableOtherInput: boolean = false;
  showOthersImage: boolean = false;
  imageOthersType = false;

  imageList: any = [];
  storeOtherImage: any;

  enableDocumentButton: boolean = false;

  documentTypesList: Set<string> = new Set();
  ultimateTypeList: any;

  id: any;
  payloadList: any = [];
  imageDocuments: string[] = Array(500).fill(null);
  uploadedDocuments: boolean[] = Array(500).fill(false);
  imageLists: string[] = Array(50).fill('');

  documentsType: Map<string, any> = new Map();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private fileService: FileService,
    private messageService: MessageService,
    private merchantBulkRegistrationService: MerchantBulkRegistrationService,
    private http: HttpClient,
    private domSanitizer: DomSanitizer,
    public dialogRef: DynamicDialogRef,
    public dialogConfig: DynamicDialogConfig
  ) {}

  ngOnInit(): void {
    this.getFileName();
    this.getMerchantReqDetails();
    this.initiateForm();
  }

  initiateForm() {
    this.addDocumentForm = new FormGroup({
      // fileSource: new FormControl(null)
    });
  }

  getImageDocuments() {
    for (let i = 0; i < this.merchantReqDetails.length; i++) {
      const index = this.documentsType.get(this.merchantReqDetails[i]?.type);
      if (index !== undefined) {
        this.imageDocuments[index] = this.merchantReqDetails[i]?.path;
      }
    }
  }

  getFileName() {
    this.merchantBulkRegistrationService.findFileName().subscribe({
      next: (res: any) => {
        if (this.accountType === res.body.data[0].accountType) {
          this.fileNameList = res.body.data[0].documentName;
        } else {
          this.fileNameList = res.body.data[1].documentName;
        }
        this.othersDocumentTypesList();
        if (res.body.responseCode !== 'S100000') {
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

  othersDocumentTypesList() {
    for (let i = 0; i < this.merchantReqDetails?.length; i++) {
      this.fileNameList.push(this.merchantReqDetails[i].type);
    }
    this.fileNameList.forEach((element: string) => {
      this.documentTypesList.add(element);
    });
    this.ultimateTypeList = [...this.documentTypesList];
    this.initializeDocumentsType();
  }

  initializeDocumentsType() {
    let i = 0;
    this.documentTypesList.forEach((element) => {
      this.documentsType.set(element, i++);
    });
    this.getImageDocuments();
  }

  getMerchantReqDetails() {
    this.merchantReqDetails = this.dialogConfig.data.documentResponses;
    this.accountType = this.dialogConfig.data.accountType;
    this.id = this.dialogConfig.data.walletNo;
  }

  actualFormat(camelCaseString: any) {
    const spacedString = camelCaseString.replace(/([a-z])([A-Z])/g, '$1 $2');
    return spacedString.charAt(0).toUpperCase() + spacedString.slice(1);
  }

  toCamelCase(spacedString: string): string {
    return spacedString
      .toLowerCase()
      .replace(/ (\w)/g, (_, char) => char.toUpperCase());
  }

  getpayloadData(obj: any) {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (obj[key]) {
          this.payloadList.push({
            path: obj[key],
            type: this.actualFormat(key),
          });
        }
      }
    }
    return this.payloadList;
  }

  submit() {
    const payload = {
      userIdentity: this.id,
      documentRequests: this.getpayloadData(this.addDocumentForm?.value),
    };
    this.displayData = JSON.stringify(payload);
    this.remarksDetails = 'Add Document request created';

    this.merchantBulkRegistrationService
      .uploadDocument(payload, this.displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.responseMessage,
            res.responseCode
          );
          this.router.navigate(['/admin/merchant/requests', this.userIdentity]);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });

    this.closeDialog();
  }

  closeDialog() {
    this.dialogRef.close();
  }

  showUploadedImage(imageFlag: any) {
    this.uploadedDocuments[imageFlag] = true;
  }

  onFiledSourceChange(event: any, imageType: any, index: any) {
    if (this.othersImageType) {
      this.disableOtherInput = true;
      this.addDocumentForm.addControl(
        this.toCamelCase(this.othersImageType),
        new FormControl('', [Validators.required])
      );
    } else {
      this.addDocumentForm.addControl(
        this.toCamelCase(imageType),
        new FormControl('', [Validators.required])
      );
    }
    this.enableDocumentButton = true;
    if (event?.target?.files?.length > 0) {
      const file = event.target.files[0];
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageLists[index] = e.target.result;
        if (this.othersImageType == imageType) {
          this.imageOthersType = true;
          this.storeOtherImage = e.target.result;
        }
      };
      reader.readAsDataURL(file);

      (this as any)[this.toCamelCase(imageType)] = file;
      const formData = new FormData();
      formData.append('file', (this as any)[this.toCamelCase(imageType)]);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          this.addDocumentForm?.patchValue({
            [this.toCamelCase(imageType)]: res.body.data,
          });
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
  }

  sanitizeImageSource(source: string | undefined): SafeUrl {
    if (source) {
      return this.domSanitizer.bypassSecurityTrustUrl(source);
    }
    return 'default-image-url';
  }

  othersImage() {
    if (this.othersImageType) this.showOthersImage = true;
    else this.showOthersImage = false;
  }
}
