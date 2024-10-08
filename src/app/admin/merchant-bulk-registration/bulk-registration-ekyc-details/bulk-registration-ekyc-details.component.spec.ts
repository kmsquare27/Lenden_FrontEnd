import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkRegistrationEkycDetailsComponent } from './bulk-registration-ekyc-details.component';

describe('BulkRegistrationEkycDetailsComponent', () => {
  let component: BulkRegistrationEkycDetailsComponent;
  let fixture: ComponentFixture<BulkRegistrationEkycDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkRegistrationEkycDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkRegistrationEkycDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
