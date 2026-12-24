import { Component, Input, OnInit } from '@angular/core';
import { LookupModel } from '@shared/models/lookup.model';

@Component({
  selector: 'app-gagu-tag',
  templateUrl: './gagu-tag.component.html',
  styleUrl: './gagu-tag.component.css'
})
export class GaguTagComponent implements OnInit {

  @Input() tag!: LookupModel;
  @Input() tagClass: string = '';

  ngOnInit(): void {}

}
