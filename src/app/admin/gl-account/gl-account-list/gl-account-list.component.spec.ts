import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GlAccountListComponent } from './gl-account-list.component';

describe('GlAccountListComponent', () => {
  let component: GlAccountListComponent;
  let fixture: ComponentFixture<GlAccountListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ GlAccountListComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GlAccountListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
