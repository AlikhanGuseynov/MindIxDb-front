import { Injectable, signal } from '@angular/core';
import { Project, ProjectTable, ProjectScript, ProjectChat } from '../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectServiceSome {
  private mockProject = signal<Project>({
    id: '1',
    name: 'E-commerce Analytics',
    description: 'Analytics dashboard for e-commerce platform',
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-12-20')
  });

  private mockTables = signal<ProjectTable[]>([
    {
      id: '1',
      name: 'users',
      rowCount: 15420,
      lastUpdate: new Date('2024-12-19'),
      linkedScriptsCount: 3,
      projectId: '1'
    },
    {
      id: '2',
      name: 'orders',
      rowCount: 8945,
      lastUpdate: new Date('2024-12-20'),
      linkedScriptsCount: 5,
      projectId: '1'
    },
    {
      id: '3',
      name: 'products',
      rowCount: 2341,
      lastUpdate: new Date('2024-12-18'),
      linkedScriptsCount: 2,
      projectId: '1'
    }
  ]);

  private mockScripts = signal<ProjectScript[]>([
    {
      id: '1',
      name: 'Weekly Active Users',
      description: 'Calculate weekly active users for the past 7 days',
      linkedTableId: '1',
      linkedTableName: 'users',
      lastUpdate: new Date('2024-12-19'),
      sqlCode: 'SELECT COUNT(DISTINCT user_id) as active_users\nFROM users \nWHERE last_activity >= NOW() - INTERVAL \'7 days\';',
      projectId: '1'
    },
    {
      id: '2',
      name: 'Daily Revenue',
      description: 'Calculate daily revenue from completed orders',
      linkedTableId: '2',
      linkedTableName: 'orders',
      lastUpdate: new Date('2024-12-20'),
      sqlCode: 'SELECT DATE(created_at) as date, SUM(total_amount) as revenue\nFROM orders \nWHERE status = \'completed\'\nGROUP BY DATE(created_at)\nORDER BY date DESC;',
      projectId: '1'
    }
  ]);

  private mockChats = signal<ProjectChat[]>([
    {
      id: '1',
      name: 'User Analysis Discussion',
      messageCount: 42,
      accessType: 'Private',
      projectId: '1',
      createdAt: new Date('2024-12-15')
    },
    {
      id: '2',
      name: 'Sales Performance Review',
      messageCount: 28,
      accessType: 'Shared',
      projectId: '1',
      createdAt: new Date('2024-12-18')
    },
    {
      id: '3',
      name: 'Product Insights',
      messageCount: 15,
      accessType: 'Public',
      projectId: '1',
      createdAt: new Date('2024-12-20')
    }
  ]);

  getProject(id: string) {
    return this.mockProject();
  }

  getProjectTables(projectId: string) {
    return this.mockTables();
  }

  getProjectScripts(projectId: string) {
    return this.mockScripts();
  }

  getProjectChats(projectId: string) {
    return this.mockChats();
  }

  addScript(script: Omit<ProjectScript, 'id'>) {
    const newScript: ProjectScript = {
      ...script,
      id: Math.random().toString(36).substr(2, 9)
    };
    this.mockScripts.update(scripts => [...scripts, newScript]);
    return newScript;
  }

  deleteScript(id: string) {
    this.mockScripts.update(scripts => scripts.filter(s => s.id !== id));
  }

  deleteTable(id: string) {
    this.mockTables.update(tables => tables.filter(t => t.id !== id));
  }


}
