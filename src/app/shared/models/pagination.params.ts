export class PaginationParams {
  page = 1;
  limit = 7;

  constructor(data: PaginationParams = {page: 1, limit: 7}) {
    this.page = data.page;
    this.limit = data.limit;
  }
}
