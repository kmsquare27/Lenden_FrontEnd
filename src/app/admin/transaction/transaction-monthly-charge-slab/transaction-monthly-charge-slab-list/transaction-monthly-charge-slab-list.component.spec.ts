import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransactionMonthlyChargeSlabListComponent } from './transaction-monthly-charge-slab-list.component';

describe('TransactionMonthlyChargeSlabListComponent', () => {
  let component: TransactionMonthlyChargeSlabListComponent;
  let fixture: ComponentFixture<TransactionMonthlyChargeSlabListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TransactionMonthlyChargeSlabListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransactionMonthlyChargeSlabListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
