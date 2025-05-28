import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantChargeConfigComponent } from './merchant-charge-config.component';

describe('MerchantChargeConfigComponent', () => {
  let component: MerchantChargeConfigComponent;
  let fixture: ComponentFixture<MerchantChargeConfigComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantChargeConfigComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantChargeConfigComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
