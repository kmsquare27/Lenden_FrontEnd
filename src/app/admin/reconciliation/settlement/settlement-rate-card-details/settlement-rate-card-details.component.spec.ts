import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettlementRateCardDetailsComponent } from './settlement-rate-card-details.component';

describe('SettlementRateCardDetailsComponent', () => {
  let component: SettlementRateCardDetailsComponent;
  let fixture: ComponentFixture<SettlementRateCardDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SettlementRateCardDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SettlementRateCardDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
