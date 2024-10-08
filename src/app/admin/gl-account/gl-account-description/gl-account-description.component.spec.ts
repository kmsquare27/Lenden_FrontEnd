import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GlAccountDescriptionComponenet } from './gl-account-description.component';

describe('FeedbackDetailsComponent', () => {
  let component: GlAccountDescriptionComponenet;
  let fixture: ComponentFixture<GlAccountDescriptionComponenet>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GlAccountDescriptionComponenet ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GlAccountDescriptionComponenet);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});