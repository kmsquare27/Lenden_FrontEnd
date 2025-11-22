import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { OverlayPanel } from 'primeng/overlaypanel';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';
import { LOCALE_LIST } from 'src/app/shared/common/common.constant';
import { AlertService } from 'src/app/shared/services/alert.service';
import { IMessageConfig } from '../message-config-model';
import { MessageConfigService } from '../message-config.service';

@Component({
    selector: 'app-message-config-list',
    templateUrl: './message-config-list.component.html',
    styleUrls: ['./message-config-list.component.scss'],
    standalone: false
})
export class MessageConfigListComponent {
  queryModel: IMessageConfig = {
    locale: '',
    key: '',
    value: '',
  };
  messageConfigList: IMessageConfig[] = [];
  localeList = LOCALE_LIST;
  loading = false;

  constructor(
    protected messageConfigService: MessageConfigService,
    private alertService: AlertService,
    private router: Router
  ) {}

  ngOnInit() {
    this.getMessageConfig();
  }

  private getMessageConfig() {
    this.loading = true;
    this.messageConfigService.getMessageConfig(this.queryModel).subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.messageConfigList = [...res.data];
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
        this.loading = false;
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(
          err.error.responseCode,
          err.error.responseMessage
        );
        this.loading = false;
      },
    });
  }

  protected onFilter(op: OverlayPanel, event: Event) {
    this.getMessageConfig();
    op.hide();
  }

  protected onReset(op: OverlayPanel, event: Event) {
    event.preventDefault();
    this.queryModel = { locale: '', key: '', value: '' };
    this.getMessageConfig();
    op.hide();
  }

  syncMessages() {
    this.loading = true;
    this.messageConfigService.getSyncMessageConfig().subscribe({
      next: (res: any) => {
        if (res.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
          this.getMessageConfig();
        } else {
          this.alertService.showAlertMessage(
            res.responseCode,
            res.responseMessage
          );
        }
        this.loading = false;
      },
      error: (err: any) => {
        this.alertService.showAlertMessage(
          err.error.responseCode,
          err.error.responseMessage
        );
        this.loading = false;
      },
    });
  }

  onEdit(item: any) {
    this.router.navigate(
      ['/admin/message-config/edit', `${item.locale}__${item.key}`],
      { state: { item } }
    );
  }
}
