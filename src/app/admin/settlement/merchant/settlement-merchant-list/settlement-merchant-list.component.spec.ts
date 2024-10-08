import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SettlementMerchantListComponent } from './settlement-merchant-list.component';

describe('SettlementMerchantListComponent', () => {
  let component: SettlementMerchantListComponent;
  let fixture: ComponentFixture<SettlementMerchantListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SettlementMerchantListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SettlementMerchantListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
