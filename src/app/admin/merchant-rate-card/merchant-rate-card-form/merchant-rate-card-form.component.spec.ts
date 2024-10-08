import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantRateCardFormComponent } from './merchant-rate-card-form.component';

describe('MerchantRateCardFormComponent', () => {
  let component: MerchantRateCardFormComponent;
  let fixture: ComponentFixture<MerchantRateCardFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantRateCardFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantRateCardFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
