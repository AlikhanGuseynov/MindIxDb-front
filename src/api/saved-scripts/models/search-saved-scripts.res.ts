import {SavedScriptSearchItemRes} from '@api/saved-scripts/models/saved-script-search-item.res';

export interface SearchSavedScriptsRes {
  items: SavedScriptSearchItemRes[] | null;
}
