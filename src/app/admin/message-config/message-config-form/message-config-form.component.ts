import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { LOCALE_LIST } from 'src/app/shared/common/common.constant';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { AlertService } from 'src/app/shared/services/alert.service';
import { MessageConfigService } from '../message-config.service';

@Component({
    selector: 'app-message-config-form',
    templateUrl: './message-config-form.component.html',
    styleUrls: ['./message-config-form.component.scss'],
    standalone: false
})
export class MessageConfigFormComponent implements OnInit {
  messageForm!: FormGroup;
  localeList = LOCALE_LIST;
  loading = false;
  isEdit = false;
  id: string | null = null;

  constructor(
    private fb: FormBuilder,
    private messageConfigService: MessageConfigService,
    private router: Router,
    private route: ActivatedRoute,
    private alertService: AlertService
  ) {}

  ngOnInit(): void {
    this.messageForm = this.fb.group({
      locale: [{ value: null, disabled: false }, Validators.required],
      key: [{ value: '', disabled: false }, Validators.required],
      value: ['', Validators.required],
    });
    this.id = this.route.snapshot.paramMap.get('id');
    const nav = history.state && history.state.item;
    if (this.id && nav) {
      this.isEdit = true;
      this.messageForm.patchValue({
        locale: nav.locale,
        key: nav.key,
        value: nav.value,
      });
      this.messageForm.get('locale')?.disable();
      this.messageForm.get('key')?.disable();
    }
  }

  submit(): void {
    if (this.messageForm.invalid) return;
    this.loading = true;
    const { value } = this.messageForm.getRawValue();
    if (this.isEdit && this.id) {
      const locale = this.messageForm.get('locale')?.value;
      const key = this.messageForm.get('key')?.value;
      this.messageConfigService
        .createMessageConfig(locale, [{ key, value }])
        .subscribe({
          next: (res: any) => {
            if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showAlertMessage(
                res?.responseCode,
                res?.responseMessage || 'Message config updated successfully!'
              );
            } else {
              this.alertService.showAlertMessage(
                res?.responseCode,
                res?.responseMessage || 'Failed to update message config'
              );
            }
            this.router.navigate(['/admin/message-config']);
          },
          error: (err: any) => {
            this.alertService.showAlertMessage(
              err?.error?.responseCode,
              err?.error?.responseMessage || 'Failed to update message config'
            );
            this.loading = false;
          },
          complete: () => {
            this.loading = false;
          },
        });
    } else {
      const { locale, key } = this.messageForm.value;
      this.messageConfigService
        .createMessageConfig(locale, [{ key, value }])
        .subscribe({
          next: (res: any) => {
            if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
              this.alertService.showAlertMessage(
                res?.responseCode,
                res?.responseMessage || 'Message config saved successfully!'
              );
            } else {
              this.alertService.showAlertMessage(
                res?.responseCode,
                res?.responseMessage || 'Failed to save message config'
              );
            }
            this.router.navigate(['/admin/message-config']);
          },
          error: (err: any) => {
            this.alertService.showAlertMessage(
              err?.error?.responseCode,
              err?.error?.responseMessage || 'Failed to save message config'
            );
            this.loading = false;
          },
          complete: () => {
            this.loading = false;
          },
        });
    }
  }

  cancel(): void {
    this.router.navigate(['/admin/message-config']);
  }
}
