import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganizationByIdHeaderComponent } from './organization-by-id-header.component';

describe('OrganizationByIdHeaderComponent', () => {
  let component: OrganizationByIdHeaderComponent;
  let fixture: ComponentFixture<OrganizationByIdHeaderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganizationByIdHeaderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganizationByIdHeaderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
