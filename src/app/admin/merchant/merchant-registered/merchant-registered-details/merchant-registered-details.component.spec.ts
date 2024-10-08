import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantRegisteredDetailsComponent } from './merchant-registered-details.component';

describe('MerchantRegisteredDetailsComponent', () => {
  let component: MerchantRegisteredDetailsComponent;
  let fixture: ComponentFixture<MerchantRegisteredDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantRegisteredDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantRegisteredDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
