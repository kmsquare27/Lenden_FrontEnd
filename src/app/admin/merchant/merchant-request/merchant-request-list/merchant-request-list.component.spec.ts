import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantRequestListComponent } from './merchant-request-list.component';

describe('MerchantRequestListComponent', () => {
  let component: MerchantRequestListComponent;
  let fixture: ComponentFixture<MerchantRequestListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantRequestListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantRequestListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
