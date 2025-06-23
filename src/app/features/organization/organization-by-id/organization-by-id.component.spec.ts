import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganizationByIdComponent } from './organization-by-id.component';

describe('OrganizationByIdComponent', () => {
  let component: OrganizationByIdComponent;
  let fixture: ComponentFixture<OrganizationByIdComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganizationByIdComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganizationByIdComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
