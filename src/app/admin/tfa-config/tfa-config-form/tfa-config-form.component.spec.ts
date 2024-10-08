import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TfaConfigFormComponent } from './tfa-config-form.component';

describe('TfaConfigFormComponent', () => {
  let component: TfaConfigFormComponent;
  let fixture: ComponentFixture<TfaConfigFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TfaConfigFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TfaConfigFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
