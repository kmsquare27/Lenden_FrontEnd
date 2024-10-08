import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkRegistrationDocumentDetailsComponent } from './bulk-registration-document-details.component';

describe('BulkRegistrationDocumentDetailsComponent', () => {
  let component: BulkRegistrationDocumentDetailsComponent;
  let fixture: ComponentFixture<BulkRegistrationDocumentDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkRegistrationDocumentDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkRegistrationDocumentDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
