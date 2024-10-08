import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettlementAggregatorListComponent } from './settlement-aggregator-list.component';

describe('SettlementAggregatorListComponent', () => {
  let component: SettlementAggregatorListComponent;
  let fixture: ComponentFixture<SettlementAggregatorListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SettlementAggregatorListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SettlementAggregatorListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
