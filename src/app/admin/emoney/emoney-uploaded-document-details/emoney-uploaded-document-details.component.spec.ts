import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmoneyUploadedDocumentDetailsComponent } from './emoney-uploaded-document-details.component';

describe('EmoneyUploadedDocumentDetailsComponent', () => {
  let component: EmoneyUploadedDocumentDetailsComponent;
  let fixture: ComponentFixture<EmoneyUploadedDocumentDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EmoneyUploadedDocumentDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmoneyUploadedDocumentDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
