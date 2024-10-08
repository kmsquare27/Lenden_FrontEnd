import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkRegistrationDetailsComponent } from './bulk-registration-details.component';

describe('BulkRegistrationDetailsComponent', () => {
  let component: BulkRegistrationDetailsComponent;
  let fixture: ComponentFixture<BulkRegistrationDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkRegistrationDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkRegistrationDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
