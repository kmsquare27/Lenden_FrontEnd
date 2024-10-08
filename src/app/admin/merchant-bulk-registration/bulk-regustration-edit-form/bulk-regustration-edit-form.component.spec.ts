import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BulkRegustrationEditFormComponent } from './bulk-regustration-edit-form.component';

describe('BulkRegustrationEditFormComponent', () => {
  let component: BulkRegustrationEditFormComponent;
  let fixture: ComponentFixture<BulkRegustrationEditFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ BulkRegustrationEditFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BulkRegustrationEditFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
