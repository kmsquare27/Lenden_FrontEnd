import { Component } from '@angular/core';
import { DynamicDialogRef, DynamicDialogConfig } from 'primeng/dynamicdialog';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-app-config-details',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-3">
      <table class="details-table">
        <tbody>
          <tr *ngFor="let item of getDisplayRows()">
            <td class="details-key">{{ item.label }}</td>
            <td class="details-value">{{ item.value }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [
    `
      .details-table {
        width: 100%;
        border-collapse: separate;
        border-spacing: 0 8px;
      }
      .details-key {
        text-align: left;
        font-weight: bold;
        padding-right: 24px;
        min-width: 160px;
        vertical-align: top;
      }
      .details-value {
        text-align: left;
        word-break: break-word;
        white-space: pre-wrap;
      }
    `,
  ],
})
export class AppConfigDetailsComponent {
  constructor(
    public ref: DynamicDialogRef,
    public config: DynamicDialogConfig
  ) {}

  private readonly LABELS: { [key: string]: string } = {
    id: 'ID',
    blacklistVersion: 'Blacklist Version',
    forceUpdateEnabled: 'Force Update Enabled',
    forceUpdateVersion: 'Force Update Version',
    link: 'App Store Link',
    message: 'Update Message',
    platform: 'Platform',
    userType: 'User Type',
    blackListed: 'Blacklisted',
    hiddenFeatureVersion: 'Hidden Feature Version',
    hiddenFeatureStatus: 'Hidden Feature Status',
    requestAuthKey: 'Request Auth Key',
    isServiceAvailable: 'Service Available',
    deviceBindingEnabled: 'Device Binding Enabled',
    notificationMessageBn: 'Notification Message (Bengali)',
    notificationMessageEn: 'Notification Message (English)',
    createdDate: 'Created Date',
  };

  private readonly USER_TYPE_LABELS: { [key: number]: string } = {
    0: 'Agent',
    1: 'Customer',
    2: 'Merchant',
    3: 'Admin',
    4: 'Distributor',
    5: 'DSR',
  };

  getDisplayRows(): { label: string; value: string }[] {
    const data =
      this.config.data && this.config.data.content
        ? this.config.data.content
        : {};
    if (typeof data !== 'object' || Array.isArray(data)) return [];
    return Object.keys(data)
      .filter(
        (key) =>
          data[key] !== null && data[key] !== undefined && data[key] !== ''
      )
      .map((key) => {
        let value = data[key];
        // Format booleans
        if (typeof value === 'boolean') value = value ? 'Yes' : 'No';
        // Format userType
        if (key === 'userType' && this.USER_TYPE_LABELS.hasOwnProperty(value))
          value = this.USER_TYPE_LABELS[value];
        // Format date
        if (key === 'createdDate' && value) {
          try {
            const date = new Date(value);
            value = date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
          } catch {}
        }
        return {
          label: this.LABELS[key] || key,
          value: value,
        };
      });
  }
}
