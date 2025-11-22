import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';

@Component({
    selector: 'app-customer-filter',
    templateUrl: './customer-filter.component.html',
    styleUrls: ['./customer-filter.component.scss'],
    standalone: false
})
export class CustomerFilterComponent {
  @Output() filterEvent = new EventEmitter<any>();
  filterForm: FormGroup | null = null;

  ngOnInit(): void {
    this.initiateFilterForm()
  }

  private initiateFilterForm() {
    this.filterForm = new FormGroup({
      nid: new FormControl(null),
      phoneNumber: new FormControl(null),
      email: new FormControl(null),
      createdAt: new FormControl(null)
    });
  }

  onSubmit() {
    console.log(this.filterForm?.value)
    // this.filterEvent.emit(this.filterForm?.value);
  }

}
