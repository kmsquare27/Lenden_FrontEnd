import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkRejectedActionsDetailsComponent } from './bulk-rejected-actions-details.component';

describe('BulkRejectedActionsDetailsComponent', () => {
  let component: BulkRejectedActionsDetailsComponent;
  let fixture: ComponentFixture<BulkRejectedActionsDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkRejectedActionsDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkRejectedActionsDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
