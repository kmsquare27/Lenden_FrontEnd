import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantRegisteredListComponent } from './merchant-registered-list.component';

describe('MerchantRegisteredListComponent', () => {
  let component: MerchantRegisteredListComponent;
  let fixture: ComponentFixture<MerchantRegisteredListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantRegisteredListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantRegisteredListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
