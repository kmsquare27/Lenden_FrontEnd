import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantRateCardListComponent } from './merchant-rate-card-list.component';

describe('MerchantRateCardListComponent', () => {
  let component: MerchantRateCardListComponent;
  let fixture: ComponentFixture<MerchantRateCardListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantRateCardListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantRateCardListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
