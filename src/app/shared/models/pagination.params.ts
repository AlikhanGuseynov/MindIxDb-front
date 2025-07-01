export class PaginationParams {
  page = 1;
  limit = 20;

  constructor(data: PaginationParams = {page: 1, limit: 20}) {
    this.page = data.page;
    this.limit = data.limit;
  }
}
