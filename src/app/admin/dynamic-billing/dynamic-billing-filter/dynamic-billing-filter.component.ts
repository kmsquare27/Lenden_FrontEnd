import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';

@Component({
    selector: 'app-dynamic-billing-filter',
    templateUrl: './dynamic-billing-filter.component.html',
    styleUrls: ['./dynamic-billing-filter.component.scss'],
    standalone: false
})
export class DynamicBillingFilterComponent {
  @Output() filterEvent = new EventEmitter<any>();
  filterForm: FormGroup | any;

  ngOnInit(): void {
    this.initiateFilterForm()
  }

  private initiateFilterForm() {
    this.filterForm = new FormGroup({
      featureCode: new FormControl(null),
      aggregatorCode: new FormControl(null),
      status: new FormControl(null),
      formType: new FormControl(null),
      fieldType: new FormControl(null),
      fieldname: new FormControl(null),
      isSavable: new FormControl(null),
    });
  }

  onSubmit() {
    console.log(this.filterForm?.value)
    // this.filterEvent.emit(this.filterForm?.value);
  }

}
