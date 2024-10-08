import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionMonthlyChargeSlabFormComponent } from './transaction-monthly-charge-slab-form.component';

describe('TransactionMonthlyChargeSlabFormComponent', () => {
  let component: TransactionMonthlyChargeSlabFormComponent;
  let fixture: ComponentFixture<TransactionMonthlyChargeSlabFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionMonthlyChargeSlabFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionMonthlyChargeSlabFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
