import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionAmountChargeSlabFormComponent } from './transaction-amount-charge-slab-form.component';

describe('TransactionAmountChargeSlabFormComponent', () => {
  let component: TransactionAmountChargeSlabFormComponent;
  let fixture: ComponentFixture<TransactionAmountChargeSlabFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionAmountChargeSlabFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionAmountChargeSlabFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
