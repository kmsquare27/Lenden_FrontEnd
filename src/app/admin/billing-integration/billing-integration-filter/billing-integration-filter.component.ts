import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';

@Component({
  selector: 'app-billing-integration-filter',
  templateUrl: './billing-integration-filter.component.html',
  styleUrls: ['./billing-integration-filter.component.scss']
})
export class BillingIntegrationFilterComponent {
  @Output() filterEvent = new EventEmitter<any>();
  filterForm: FormGroup | null = null;
  priorities = [
    { name: 'High', value: 'high'},
    { name: 'Medium', value: 'medium'},
    { name: 'Low', value: 'low'},
  ];

  ngOnInit(): void {
    this.initiateFilterForm()
  }

  private initiateFilterForm() {
    this.filterForm = new FormGroup({
      featureCode: new FormControl(null),
      aggregatorCode: new FormControl(null),
      status: new FormControl(null),
      priority: new FormControl(null),
      createdAt: new FormControl(null)
    });
  }

  onSubmit() {
    console.log(this.filterForm?.value)
    // this.filterEvent.emit(this.filterForm?.value);
  }

}
