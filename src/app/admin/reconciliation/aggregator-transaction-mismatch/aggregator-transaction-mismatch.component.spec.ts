import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AggregatorTransactionMismatchComponent } from './aggregator-transaction-mismatch.component';

describe('AggregatorTransactionMismatchComponent', () => {
  let component: AggregatorTransactionMismatchComponent;
  let fixture: ComponentFixture<AggregatorTransactionMismatchComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AggregatorTransactionMismatchComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AggregatorTransactionMismatchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
