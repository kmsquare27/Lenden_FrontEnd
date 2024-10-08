import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionAmountChargeSlabListComponent } from './transaction-amount-charge-slab-list.component';

describe('TransactionAmountChargeSlabListComponent', () => {
  let component: TransactionAmountChargeSlabListComponent;
  let fixture: ComponentFixture<TransactionAmountChargeSlabListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionAmountChargeSlabListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionAmountChargeSlabListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
