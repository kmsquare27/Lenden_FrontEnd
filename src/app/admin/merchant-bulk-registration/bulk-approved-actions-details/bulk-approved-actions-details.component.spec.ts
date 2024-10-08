import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkApprovedActionsDetailsComponent } from './bulk-approved-actions-details.component';

describe('BulkApprovedActionsDetailsComponent', () => {
  let component: BulkApprovedActionsDetailsComponent;
  let fixture: ComponentFixture<BulkApprovedActionsDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkApprovedActionsDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkApprovedActionsDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
