import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { DropdownModule } from 'primeng/dropdown';
import { AccordionModule } from 'primeng/accordion';
import { TabViewModule } from 'primeng/tabview';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-organization-details-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CardModule,
    TableModule,
    ButtonModule,
    DialogModule,
    DropdownModule,
    AccordionModule,
    TabViewModule,
    AvatarModule,
    InputTextModule,
  ],
  templateUrl: './organization-details-page.component.html',
  styleUrl: './organization-details-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrganizationDetailsPageComponent {
  // --- Данные организации ---
  organization = {
    logo: 'https://ui-avatars.com/api/?name=MindIx',
    name: 'MindIx',
    description: 'Платформа для управления проектами и базами данных в B2B-сегменте. Помогает компаниям эффективно управлять данными и проектами.',
  };

  // --- Список проектов ---
  projects = [
    {
      name: 'AI Chatbot',
      status: 'Активен',
      members: [
        { name: 'Иван', avatar: 'https://randomuser.me/api/portraits/men/32.jpg' },
        { name: 'Мария', avatar: 'https://randomuser.me/api/portraits/women/44.jpg' },
        { name: 'Джон', avatar: 'https://randomuser.me/api/portraits/men/45.jpg' },
      ],
      dbType: 'PostgreSQL',
      chats: 3,
      scripts: 5,
    },
    {
      name: 'Data Lake',
      status: 'В архиве',
      members: [
        { name: 'Анна', avatar: 'https://randomuser.me/api/portraits/women/65.jpg' },
        { name: 'Петр', avatar: 'https://randomuser.me/api/portraits/men/66.jpg' },
      ],
      dbType: 'MongoDB',
      chats: 1,
      scripts: 2,
    },
  ];

  // --- Диалог создания проекта ---
  displayCreateDialog = false;
  dbTypes = [
    { label: 'PostgreSQL', value: 'PostgreSQL' },
    { label: 'MongoDB', value: 'MongoDB' },
    { label: 'MySQL', value: 'MySQL' },
  ];
  newProject = {
    name: '',
    dbType: null,
    description: '',
  };

  // --- Состояния загрузки ---
  loadingProjects = false;
  loadingOrganization = false;

  openCreateDialog() {
    this.displayCreateDialog = true;
  }
  closeCreateDialog() {
    this.displayCreateDialog = false;
  }
  // --- Методы для кнопок (заглушка) ---
  editOrganization() {}
  editProject(project: any) {}
  deleteProject(project: any) {}
  createProject() {
    this.closeCreateDialog();
  }
} 