import {SavedScriptVisibilityEnum} from '@shared/enums/saved-script-visibility.enum';
import {SavedScriptTableColumnRes} from '@api/saved-scripts/models/saved-script-table-column.res';
import {SavedScriptTableRefRes} from '@api/saved-scripts/models/saved-script-table-ref.res';

export interface RunSavedScriptRes {
  scriptId: string | null;
  projectId: string | null;
  databaseId: string | null;
  name: string | null;
  visibility: SavedScriptVisibilityEnum;
  columns: SavedScriptTableColumnRes[] | null;
  tableRef: SavedScriptTableRefRes | null;
}
