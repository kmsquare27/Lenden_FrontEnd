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
import { MerchantService } from '../../merchant.service';
import { MessageService } from 'primeng/api';
import { FileUpload } from 'primeng/fileupload';
import { DomSanitizer, SafeUrl } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';

interface UploadEvent {
  originalEvent: Event;
  files: File[];
}

interface DocumentItem {
  path: string;
  fileName: string;
  createdDate: string;
}

@Component({
    selector: 'app-merchant-file',
    templateUrl: './merchant-file.component.html',
    styleUrls: ['./merchant-file.component.scss'],
    providers: [MessageService],
    standalone: false
})
export class MerchantFileComponent {
  @ViewChild('fileUpload') fileUpload!: FileUpload;
  addDocumentForm: FormGroup | any;
  eventFiles: any[] = [];
  documentRequests: any[] = [];
  userIdentity: any;
  displayData: any;
  remarksDetails: any;
  num = 0;
  uploaded: any;

  baseUrl: any;
  optinalDocument: any;

  fileNameList: any = [];
  merchantReqDetails: any;
  accountType: any;
  imageName: any;
  imageType: any;
  othersImageType: any;
  disableOtherInput: boolean = false;
  showOthersImage: boolean = false;
  imageOthersType = false;
  isOtherImage: boolean = true;

  imageList: any = [];
  storeOtherImage: string = '';

  enableDocumentButton: boolean = false;

  documentTypesList: Set<string> = new Set();
  documentTypesName: Map<string, string> = new Map();
  ultimateTypeList: any;

  id: any;
  payloadList: any = [];
  imageDocuments: DocumentItem[][] = Array(500)
    .fill(null)
    .map(() => []);
  uploadedDocuments: number[] = Array(500).fill(0);
  imageLists: string[] = Array(50).fill('');
  existingImageList: any;

  documentsType: Map<string, any> = new Map();

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private alertService: AlertService,
    private fileService: FileService,
    private messageService: MessageService,
    private merchantService: MerchantService,
    private http: HttpClient,
    private domSanitizer: DomSanitizer
  ) {}

  ngOnInit(): void {
    this.baseUrl = environment.baseUrl;

    this.getMerchantReqDetails();
    this.initiateForm();
  }

  initiateForm() {
    this.addDocumentForm = new FormGroup({
      // fileSource: new FormControl(null)
    });
  }

  getImageDocuments() {
    for (let i = 0; i < this.merchantReqDetails?.documents.length; i++) {
      const index = this.documentsType.get(
        this.merchantReqDetails?.documents[i]?.type
      );
      if (index !== undefined) {
        for (let x of this.merchantReqDetails?.documents[i].merchantDocuments) {
          this.imageDocuments[index].push({
            path: x.path,
            fileName: x.fileName,
            createdDate: x.createdDate,
          });
        }
      }
    }
  }

  getFileName() {
    this.merchantService.findFileName().subscribe({
      next: (res: any) => {
        if (this.accountType === res.body.data[0].accountType) {
          this.fileNameList = res.body.data[0].documentName;
        } else {
          this.fileNameList = res.body.data[1].documentName;
        }
        if (res.body.responseCode !== 'S100000') {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
        }
        this.othersDocumentTypesList();
        this.getImageDocuments();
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
    for (let x of this.merchantReqDetails?.documents) {
      this.fileNameList.push(x.type);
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
  }

  getMerchantReqDetails() {
    this.userIdentity = this.activatedRoute.snapshot.params['userIdentity'];
    this.merchantService.findMerchantRequest(this.userIdentity).subscribe({
      next: (res: any) => {
        this.merchantReqDetails = res.body.data;
        this.accountType = res.body.data.accountType;
        this.getFileName();
        this.id = res.body.data.userIdentity;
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

  actualFormat(camelCaseString: any) {
    const spacedString = camelCaseString.replace(/([a-z])([A-Z])/g, '$1 $2');
    return spacedString.charAt(0).toUpperCase() + spacedString.slice(1);
  }

  toCamelCase(spacedString: string): string {
    const temp = spacedString
      .toLowerCase()
      .replace(/ (\w)/g, (_, char) => char.toUpperCase());
    return temp;
  }

  getpayloadData(obj: any) {
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        if (obj[key]) {
          this.payloadList.push({
            path: obj[key],
            type: this.actualFormat(key),
            fileName: this.documentTypesName.get(key),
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

    this.merchantService
      .uploadDocument(payload, this.displayData, this.remarksDetails)
      .subscribe({
        next: (res: any) => {
          this.alertService.showCommonAlertMessage(
            res.body.responseMessage,
            res.body.responseCode
          );
          this.router.navigate([
            `/admin/merchant/requests/${this.userIdentity}`,
          ]);
        },
        error: (err: any) => {
          this.alertService.showCommonAlertMessage(
            err.error.responseMessage,
            err.error.responseCode
          );
        },
      });
  }

  showUploadedImage(imageFlag: any) {
    this.uploadedDocuments[imageFlag]++;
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
      this.documentTypesName.set(this.toCamelCase(imageType), file.name);
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageLists[index] = e.target.result;
        if (this.othersImageType == imageType) {
          this.imageOthersType = true;
          this.storeOtherImage = e.target.result;
          this.isOtherImage = this.isImage(file.name);
        }
      };
      reader.readAsDataURL(file);

      (this as any)[this.toCamelCase(imageType)] = file;
      const formData = new FormData();
      formData.append('file', (this as any)[this.toCamelCase(imageType)]);
      this.fileService.public(formData).subscribe({
        next: (res: any) => {
          if (this.imageOthersType)
            this.optinalDocument = this.baseUrl + res.body.data;
          this.addDocumentForm?.patchValue({
            [this.toCamelCase(imageType)]: res.body.data,
          });
          if (this.uploadedDocuments[index] <= 1) {
            if (this.isImage(file.name)) {
              this.imageDocuments[index].unshift({
                path: this.imageLists[index],
                fileName: file.name,
                createdDate: 'New',
              });
            } else {
              this.imageDocuments[index].unshift({
                path: this.baseUrl + res.body.data,
                fileName: file.name,
                createdDate: 'New',
              });
            }
          } else {
            if (this.isImage(file.name)) {
              this.imageDocuments[index][0] = {
                path: this.imageLists[index],
                fileName: file.name,
                createdDate: 'New',
              };
            } else {
              this.imageDocuments[index][0] = {
                path: this.baseUrl + res.body.data,
                fileName: file.name,
                createdDate: 'New',
              };
            }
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
    }
  }

  isImage(document: any): boolean {
    if (document === null) return true;
    let ext = '';
    for (let i = document.length - 1; i >= 0; i--) {
      if (document[i] == '.') break;
      ext += document[i];
    }
    ext = ext.split('').reverse().join('');
    if (ext === 'jpeg' || ext === 'png' || ext === 'svg' || ext === 'jpg')
      return true;
    else return false;
  }

  downloadFile(document: any): void {
    if (document) {
      window.open(document, '_blank');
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

  removeTime(data: any) {
    return data.split(' ')[0];
  }
}
