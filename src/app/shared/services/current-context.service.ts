import {Injectable} from '@angular/core';
import {BehaviorSubject, combineLatest, map} from 'rxjs';
import {OrganizationRes} from '@api/organization/models/organization.res';
import {ProjectRes} from '@api/project/models/project.res';
import {DataBaseListItemRes} from '@api/data-base/models/data-base-list-item.res';

export interface CurrentContextState {
  organization: OrganizationRes | null;
  project: ProjectRes | null;
  database: DataBaseListItemRes | null;
}

@Injectable({
  providedIn: 'root'
})
export class CurrentContextService {
  private organization$ = new BehaviorSubject<OrganizationRes | null>(null);
  private project$ = new BehaviorSubject<ProjectRes | null>(null);
  private database$ = new BehaviorSubject<DataBaseListItemRes | null>(null);

  readonly context$ = combineLatest([
    this.organization$,
    this.project$,
    this.database$
  ]).pipe(
    map(([organization, project, database]) => ({
      organization,
      project,
      database
    }))
  );

  setOrganization(organization: OrganizationRes | null): void {
    this.organization$.next(organization);
  }

  setProject(project: ProjectRes | null): void {
    this.project$.next(project);
  }

  setDatabase(database: DataBaseListItemRes | null): void {
    this.database$.next(database);
  }

  getOrganization(): OrganizationRes | null {
    return this.organization$.value;
  }

  getProject(): ProjectRes | null {
    return this.project$.value;
  }

  getDatabase(): DataBaseListItemRes | null {
    return this.database$.value;
  }
}
