import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppConfigService } from '@shared/service/app-config.service';
import { API_ENDPOINTS } from '../../../core/constants/api.constants';
import { Project, ProjectScript, ProjectChat } from '../models/project.model';

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  constructor(
    private http: HttpClient,
    private appConfig: AppConfigService
  ) { }

  private get baseUrl(): string {
    return this.appConfig.baseUrl;
  }

  /**
   * Get project by ID
   */
  getProject(orgId: string, projectId: string): Observable<Project> {
    const url = this.baseUrl + API_ENDPOINTS.PROJECT.BY_ID(orgId, projectId);
    return this.http.get<Project>(url);
  }

  /**
   * Get all projects for organization
   */
  getProjects(orgId: string): Observable<Project[]> {
    const url = this.baseUrl + API_ENDPOINTS.PROJECT.LIST(orgId);
    return this.http.get<Project[]>(url);
  }

  /**
   * Create new project
   */
  createProject(orgId: string, project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Observable<Project> {
    const url = this.baseUrl + API_ENDPOINTS.PROJECT.CREATE(orgId);
    return this.http.post<Project>(url, project);
  }

  /**
   * Update project
   */
  updateProject(orgId: string, projectId: string, project: Partial<Project>): Observable<Project> {
    const url = this.baseUrl + API_ENDPOINTS.PROJECT.UPDATE(orgId, projectId);
    return this.http.put<Project>(url, project);
  }

  /**
   * Delete project
   */
  deleteProject(orgId: string, projectId: string): Observable<void> {
    const url = this.baseUrl + API_ENDPOINTS.PROJECT.DELETE(orgId, projectId);
    return this.http.delete<void>(url);
  }

  /**
   * Get project scripts
   */
  getProjectScripts(orgId: string, projectId: string): Observable<ProjectScript[]> {
    const url = this.baseUrl + API_ENDPOINTS.PROJECT.SCRIPTS(orgId, projectId);
    return this.http.get<ProjectScript[]>(url);
  }

  /**
   * Get project chats
   */
  getProjectChats(orgId: string, projectId: string): Observable<ProjectChat[]> {
    const url = this.baseUrl + API_ENDPOINTS.PROJECT.CHATS(orgId, projectId);
    return this.http.get<ProjectChat[]>(url);
  }

  /**
   * Add script to project
   */
  addScript(orgId: string, projectId: string, script: Omit<ProjectScript, 'id' | 'lastUpdate'>): Observable<ProjectScript> {
    const url = this.baseUrl + API_ENDPOINTS.PROJECT.SCRIPTS(orgId, projectId);
    return this.http.post<ProjectScript>(url, script);
  }

  /**
   * Delete script
   */
  deleteScript(orgId: string, projectId: string, scriptId: string): Observable<void> {
    const url = `${this.baseUrl}${API_ENDPOINTS.PROJECT.SCRIPTS(orgId, projectId)}/${scriptId}`;
    return this.http.delete<void>(url);
  }
}
