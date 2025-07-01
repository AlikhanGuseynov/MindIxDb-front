export class PaginationRes<T> {
  items: T[] = [];
  total = 0;
  page = 0;
  limit = 0;
}
