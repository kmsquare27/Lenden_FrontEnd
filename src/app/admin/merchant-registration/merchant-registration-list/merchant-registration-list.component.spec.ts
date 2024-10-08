import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantRegistrationListComponent } from './merchant-registration-list.component';

describe('MerchantRegistrationListComponent', () => {
  let component: MerchantRegistrationListComponent;
  let fixture: ComponentFixture<MerchantRegistrationListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantRegistrationListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantRegistrationListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
