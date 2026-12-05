import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { GameUtils } from '@shared/utils/game-utils';
import { BuildsService } from '@shared/api/builds.service';
import { Utils } from '@shared/utils/utils';
import { BuildLoadoutModel } from '@shared/models/build.model';

@Component({
  selector: 'app-character-build',
  templateUrl: './character-build.component.html',
  styleUrl: './character-build.component.css'
})
export class CharacterBuildComponent implements OnInit {

  @Input() character!: string;
  @Input() simpleView: boolean = false;
  @Input() loadoutStyle: 'tab' | 'number' = 'tab';
  @Output() hasBuild: EventEmitter<boolean> = new EventEmitter<boolean>();

  buildmd: BuildLoadoutModel | undefined = undefined;
  weaponsLabel: string = '';
  setsLabel: string = '';
  currentLoadoutIndex: number = 0;

  constructor(private buildsService: BuildsService) { }

  ngOnInit(): void {
    this.loadBuild();
    this.renderLabels();
  }

  loadBuild(): void {
    this.buildmd = this.buildsService.getByCharacter(this.character);
    this.hasBuild.emit(this.buildmd != null);
  }

  renderLabels(): void {
    if (this.buildmd) {
      this.weaponsLabel = GameUtils.getWeaponsLabel(this.buildmd.gameCode);
      this.setsLabel = GameUtils.getSetsLabel(this.buildmd.gameCode);
    }
  }

  isMobile(): boolean {
    return Utils.isMobile();
  }
}
