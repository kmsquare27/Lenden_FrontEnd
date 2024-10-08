import { ComponentFixture, TestBed } from '@angular/core/testing';

import {GlAccountFormComponent} from './gl-account-form.component';

describe('GlAccountFormComponent', () => {
  let component: GlAccountFormComponent;
  let fixture: ComponentFixture<GlAccountFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GlAccountFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GlAccountFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
