import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TermsConditionFormComponent } from './terms-condition-form.component';

describe('TermsConditionFormComponent', () => {
  let component: TermsConditionFormComponent;
  let fixture: ComponentFixture<TermsConditionFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TermsConditionFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TermsConditionFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
