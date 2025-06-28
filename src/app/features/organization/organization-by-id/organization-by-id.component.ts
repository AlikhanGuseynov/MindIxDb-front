import { Component, ChangeDetectionStrategy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

// PrimeNG Imports
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { AccordionModule } from 'primeng/accordion';
import { TabViewModule } from 'primeng/tabview';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { DividerModule } from 'primeng/divider';
import {OrganizationService} from '@api/organization/organization.service';
import {ActivatedRoute} from '@angular/router';
import {take, tap} from 'rxjs';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {OrganizationByIdHeaderComponent} from '../organization-by-id-header/organization-by-id-header.component';

interface Organization {
  id: string;
  name: string;
  description: string;
  logo: string;
  createdAt: Date;
  memberCount: number;
}

interface Project {
  id: string;
  name: string;
  status: 'active' | 'inactive' | 'draft';
  description: string;
  dbType: string;
  chatCount: number;
  scriptCount: number;
  members: ProjectMember[];
  createdAt: Date;
}

interface ProjectMember {
  id: string;
  name: string;
  avatar: string;
  role: string;
}

interface DatabaseType {
  label: string;
  value: string;
}

@Component({
  selector: 'app-organization-by-id',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    CardModule,
    ButtonModule,
    TableModule,
    DialogModule,
    DropdownModule,
    AccordionModule,
    TabViewModule,
    AvatarModule,
    AvatarGroupModule,
    InputTextModule,
    TagModule,
    DividerModule,
    OrganizationByIdHeaderComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './organization-by-id.component.html',
})
export class OrganizationByIdComponent implements OnInit {
  // Signals for reactive state management
  organizatissson = signal<Organization>({
    id: '1',
    name: 'TechCorp Solutions',
    description: 'Инновационная IT-компания, специализирующаяся на разработке корпоративных решений и управлении данными',
    logo: '',
    createdAt: new Date('2023-01-15'),
    memberCount: 24
  });

  projects = signal<Project[]>([
    {
      id: '1',
      name: 'CRM Analytics',
      status: 'active',
      description: 'Система аналитики клиентских данных',
      dbType: 'PostgreSQL',
      chatCount: 8,
      scriptCount: 23,
      members: [
        { id: '1', name: 'Александр Петров', avatar: '', role: 'Lead Developer' },
        { id: '2', name: 'Мария Иванова', avatar: '', role: 'Data Analyst' },
        { id: '3', name: 'Дмитрий Сидоров', avatar: '', role: 'DevOps' },
        { id: '4', name: 'Елена Козлова', avatar: '', role: 'QA Engineer' }
      ],
      createdAt: new Date('2024-01-10')
    },
    {
      id: '2',
      name: 'Inventory Management',
      status: 'active',
      description: 'Управление складскими запасами',
      dbType: 'MySQL',
      chatCount: 5,
      scriptCount: 15,
      members: [
        { id: '5', name: 'Игорь Волков', avatar: '', role: 'Backend Developer' },
        { id: '6', name: 'Анна Смирнова', avatar: '', role: 'Frontend Developer' }
      ],
      createdAt: new Date('2024-02-05')
    },
    {
      id: '3',
      name: 'Data Warehouse',
      status: 'draft',
      description: 'Централизованное хранилище данных',
      dbType: 'MongoDB',
      chatCount: 2,
      scriptCount: 7,
      members: [
        { id: '7', name: 'Сергей Орлов', avatar: '', role: 'Data Engineer' }
      ],
      createdAt: new Date('2024-03-01')
    }
  ]);
  showCreateDialog = signal<boolean>(false);
  isCreating = signal<boolean>(false);
  organization = signal<OrganizationRes>(new OrganizationRes())

  createProjectForm!: FormGroup;

  databaseTypes: DatabaseType[] = [
    { label: 'PostgreSQL', value: 'postgresql' },
    { label: 'MySQL', value: 'mysql' },
    { label: 'MongoDB', value: 'mongodb' },
    { label: 'SQLite', value: 'sqlite' },
    { label: 'Redis', value: 'redis' },
    { label: 'Oracle Database', value: 'oracle' }
  ];

  constructor(
    private fb: FormBuilder,
    private organizationService: OrganizationService,
    private _route: ActivatedRoute,
  ) {
    this.initializeForm();
  }

  ngOnInit(): void {
    // Component initialization logic if needed
    this.loadOrgInfo();
  }

  loadOrgInfo(){
    const id = this._route.snapshot.params['orgId'];
    this.organizationService.getById(id)
      .pipe(
        take(1),
        tap((res: OrganizationRes) => {
            this.organization.set(res)
        })
      )
      .subscribe()
  }

  private initializeForm(): void {
    this.createProjectForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      dbType: ['', Validators.required],
      description: ['']
    });
  }

  showCreateProjectDialog(): void {
    this.showCreateDialog.set(true);
    this.createProjectForm.reset();
  }

  hideCreateProjectDialog(): void {
    this.showCreateDialog.set(false);
    this.createProjectForm.reset();
  }

  createProject(): void {
    if (this.createProjectForm.valid) {
      this.isCreating.set(true);

      // Simulate API call delay
      setTimeout(() => {
        const formValue = this.createProjectForm.value;
        const newProject: Project = {
          id: Date.now().toString(),
          name: formValue.name,
          status: 'draft',
          description: formValue.description || '',
          dbType: this.databaseTypes.find(db => db.value === formValue.dbType)?.label || formValue.dbType,
          chatCount: 0,
          scriptCount: 0,
          members: [],
          createdAt: new Date()
        };

        // Add new project to the list
        this.projects.update(projects => [...projects, newProject]);

        this.isCreating.set(false);
        this.hideCreateProjectDialog();
      }, 1500);
    }
  }

  getStatusLabel(status: string): string {
    const statusMap: Record<string, string> = {
      'active': 'Активный',
      'inactive': 'Неактивный',
      'draft': 'Черновик'
    };
    return statusMap[status] || status;
  }

  getStatusSeverity(status: string): string {
    const severityMap: Record<string, string> = {
      'active': 'success',
      'inactive': 'danger',
      'draft': 'warning'
    };
    return severityMap[status] || 'info';
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(part => part.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getAvatarColor(name: string): string {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  }

  trackByProjectId(index: number, project: Project): string {
    return project.id;
  }

  trackByMemberId(index: number, member: ProjectMember): string {
    return member.id;
  }
}
