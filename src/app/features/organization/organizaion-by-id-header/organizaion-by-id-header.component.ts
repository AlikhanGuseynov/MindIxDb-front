import { ChangeDetectionStrategy, Component } from '@angular/core';
import {Button} from "primeng/button";
import {DatePipe} from "@angular/common";

@Component({
  selector: 'app-organizaion-by-id-header',
    imports: [
        Button,
        DatePipe
    ],
  templateUrl: './organizaion-by-id-header.component.html',
  styleUrl: './organizaion-by-id-header.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OrganizaionByIdHeaderComponent {

}
