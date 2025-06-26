import {Injectable} from '@angular/core';
import {environment} from '../../../environments/environments';

@Injectable({
  providedIn: 'root'
})
export class AppConfigService {

  constructor() {
  }

  get baseUrl(): string {
    return environment.baseUrl;
  }

}
