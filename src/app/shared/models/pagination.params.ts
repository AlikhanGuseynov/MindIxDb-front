export class PaginationParams {
  page = 1;
  limit = 100;

  constructor(data: PaginationParams = {page: 1, limit: 100}) {
    this.page = data.page;
    this.limit = data.limit;
  }
}
