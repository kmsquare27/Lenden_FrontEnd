import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { STRReportService } from '../str-report.service';
import { ResponseCodeEnum } from 'src/app/shared/Entity/response.enum';

@Component({
  selector: 'app-receive-report-modal',
  templateUrl: './receive-report-modal.component.html',
  styleUrls: ['./receive-report-modal.component.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    DialogModule,
    DropdownModule,
    InputTextareaModule,
    ButtonModule,
  ],
})
export class ReceiveReportModalComponent implements OnInit {
  @Input() visible: boolean = false;
  @Input() reportId: string = '';
  @Output() visibleChange = new EventEmitter<boolean>();
  @Output() onReceive = new EventEmitter<{
    assignedTo: string;
    remarks: string;
  }>();

  assignedTo: string = '';
  remarks: string = '';
  loggedInUsername: string = '';

  assignedToOptions: { label: string; value: string }[] = [];

  constructor(private strReportService: STRReportService) {}

  ngOnInit(): void {
    this.fetchLoggedInUser();
  }

  private fetchLoggedInUser(): void {
    this.strReportService.fetchAccount().subscribe({
      next: (response) => {
        if (response.responseCode === ResponseCodeEnum.OPERATION_SUCCESSFUL) {
          this.loggedInUsername = response.data.username || 'Myself';
          this.assignedTo = this.loggedInUsername;
          this.assignedToOptions = [
            { label: this.loggedInUsername, value: this.loggedInUsername },
          ];
        }
      },
      error: (error) => {
        console.error('Error fetching logged-in user:', error);
        // Fallback to default
        this.assignedTo = 'Myself';
        this.assignedToOptions = [{ label: 'Myself', value: 'Myself' }];
      },
    });
  }

  closeModal(): void {
    this.visible = false;
    this.visibleChange.emit(false);
    this.resetForm();
  }

  receive(): void {
    this.onReceive.emit({
      assignedTo: this.assignedTo,
      remarks: this.remarks,
    });
    this.closeModal();
  }

  private resetForm(): void {
    this.assignedTo = this.loggedInUsername || 'Myself';
    this.remarks = '';
  }
}
