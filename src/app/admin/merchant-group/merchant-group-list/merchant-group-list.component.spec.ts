import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MerchantGroupListComponent } from './merchant-group-list.component';

describe('MerchantGroupListComponent', () => {
  let component: MerchantGroupListComponent;
  let fixture: ComponentFixture<MerchantGroupListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MerchantGroupListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MerchantGroupListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
