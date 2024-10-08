import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CogConfigFormComponent } from './cog-config-form.component';

describe('CogConfigFormComponent', () => {
  let component: CogConfigFormComponent;
  let fixture: ComponentFixture<CogConfigFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CogConfigFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CogConfigFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
