import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AggregatorTransactionSummaryComponent } from './aggregator-transaction-summary.component';

describe('AggregatorTransactionSummaryComponent', () => {
  let component: AggregatorTransactionSummaryComponent;
  let fixture: ComponentFixture<AggregatorTransactionSummaryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AggregatorTransactionSummaryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AggregatorTransactionSummaryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
