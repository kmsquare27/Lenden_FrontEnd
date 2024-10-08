import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkRegistrationDocumentComponent } from './bulk-registration-document.component';

describe('BulkRegistrationDocumentComponent', () => {
  let component: BulkRegistrationDocumentComponent;
  let fixture: ComponentFixture<BulkRegistrationDocumentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkRegistrationDocumentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkRegistrationDocumentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
