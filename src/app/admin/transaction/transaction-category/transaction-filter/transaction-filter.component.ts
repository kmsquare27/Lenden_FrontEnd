import { Component, EventEmitter, Output } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';

@Component({
    selector: 'app-transaction-filter',
    templateUrl: './transaction-filter.component.html',
    styleUrls: ['./transaction-filter.component.scss'],
    standalone: false
})
export class TransactionFilterComponent {
  filterForm: FormGroup | null = null;
  @Output() filterEvent = new EventEmitter<any>();

  ngOnInit(): void {
    this.initiateFilterForm()
  }

  private initiateFilterForm() {
    this.filterForm = new FormGroup({
      transactionCategoryName: new FormControl(null),
      transactionCategoryCode: new FormControl(null),
      isActive: new FormControl(null),
      fromDate: new FormControl(null),
      toDate: new FormControl(null),
    });
  }

  onSubmit() {
    console.log(this.filterForm?.value)
    // this.filterEvent.emit(this.filterForm?.value);
  }


  // private listenForSearch() {
  //   this.filterForm?.controls['search'].valueChanges.pipe(debounceTime(500)).subscribe(res => {
  //     const statusFlag = this.filterForm?.controls['isActive'].value;
  //     if (res) {
  //       const filterPayload: UserFilterModel = new UserFilterModel();
  //       filterPayload.username = res;
  //       if (statusFlag) {
  //         filterPayload.isActive = this.filterForm?.get('isActive')?.value === '1' ? true : false;
  //       } else {
  //         filterPayload.isActive = null;
  //       }
  //       this.filterEvent.emit(filterPayload);
  //     }
  //   });
  // }

  // private listenForStatusChange() {
  //   this.filterForm?.controls['isActive'].valueChanges.subscribe(res => {
  //     const searchValue = this.filterForm?.controls['search'].value;
  //     if (res) {
  //       const filterPayload = new UserFilterModel();
  //       filterPayload.isActive = res === '1' ? true : false;
  //       if (searchValue) {
  //         filterPayload.username = searchValue;
  //       } else {
  //         filterPayload.username = null;
  //       }
  //       this.filterEvent.emit(filterPayload);
  //     }
  //   });
  // }

  // private listenToDateChange() {

  // }

}
