import { Component, Input, OnInit } from '@angular/core';
import { BuildsService } from '@shared/api/builds.service';
import { EquipmentService } from '@shared/api/equipment.service';
import { LookupsService } from '@shared/api/lookups.service';
import { EquipmentEffectModel, EquipmentModel } from '@shared/models/equipment.model';
import { LookupModel } from '@shared/models/lookup.model';
import { Constants } from '@shared/utils/constants';
import { TextUtils } from '@shared/utils/text-utils';
import { Utils } from '@shared/utils/utils';

@Component({
  selector: 'app-equipment-details',
  templateUrl: './equipment-details.component.html',
  styleUrl: './equipment-details.component.css'
})
export class EquipmentDetailsComponent implements OnInit {

  readonly Utils = Utils;
  readonly UUID = Utils.generateUUID();

  @Input() name!: string;
  @Input() type!: string;
  @Input() equippedValue: string | null = null;
  @Input() showAdditionalInfo: boolean = true;
  @Input() showEquippedBy = false;
  @Input() effectStyle: 'popover' | 'box' = 'popover';
  @Input() dimensions: number = 80;
  @Input() backgroundStyle: 'solid' | 'fade' | 'none' = 'solid';

  equipment!: EquipmentModel;
  effectList: EquipmentEffectModel[] = [];
  rarity: LookupModel | undefined = undefined;
  subType: LookupModel | undefined = undefined;
  equippedCharacters: string[] = [];

  constructor(
    private equipmentService: EquipmentService,
    private textUtils: TextUtils,
    private buildsService: BuildsService,
    private lookupsService: LookupsService
  ) {}

  ngOnInit(): void {
    this.loadBasicData();
    this.formatEffects();
    this.loadEquippedBy();
  }

  loadBasicData(): void {
    this.equipment = this.equipmentService.getOne(this.name, this.type)!;
    this.rarity = this.lookupsService.getOne(this.equipment.rarity, Constants.lookupType.RARITY);
    this.subType = this.lookupsService.getOne(this.equipment.subType, Constants.lookupType.TYPE)!;
  }

  private formatEffects(): void {
    if (!this.equipment) {
      this.effectList = [];
      return;
    }
    this.effectList = this.filterEquipmentEffects()
      .map(effect => {
        effect.formattedDescription = this.textUtils.colorize(
          effect.description,
          this.equipment!.gameCode
        );
        return effect;
      });
  }

  private filterEquipmentEffects(): EquipmentEffectModel[] {
    if (!this.equippedValue) {
      return this.equipment.effects;
    }
    if (this.type == Constants.EQUIPMENT_TYPE.WEAPON) {
      return this.filterWeaponEffects();
    }
    if (this.type == Constants.EQUIPMENT_TYPE.SET) {
      return this.filterSetEffects();
    }
    return [];
  }

  private filterWeaponEffects(): EquipmentEffectModel[] {
    return this.equipment.effects
      .filter((effect: EquipmentEffectModel) =>effect.effectCondition == this.equippedValue);
  }

  private filterSetEffects(): EquipmentEffectModel[] {
    const equippedPieces = this.equippedValue ? this.equippedValue.split(',') : [];
    return this.equipment.effects.filter((effect: EquipmentEffectModel) =>
      equippedPieces.some(equippedPieceCode => {
        if (Utils.isNumber(equippedPieceCode) && Utils.isNumber(effect.effectCondition)) {
          return Number(effect.effectCondition) <= Number(equippedPieceCode);
        } else if (Utils.isNumber(effect.effectCondition)) {
          return Number(effect.effectCondition) <= equippedPieces.length;
        } else {
          return effect.effectCondition === equippedPieceCode;
        }
      })
    );
  }

  private loadEquippedBy(): void {
    if (this.showEquippedBy) {
      this.equippedCharacters = this.buildsService.getEquippedBy(this.name, this.type);
    }
  }

  get isBackgroundStyleFade(): boolean {
    return !!this.rarity && this.backgroundStyle === 'fade';
  }

  get equipmentImageStyle(): string {
    if (!this.rarity || this.backgroundStyle !== 'solid') {
      return '';
    }
    return this.rarity['backgroundStyle'] ? (this.rarity['backgroundStyle'] as string) : '';
  }

  get hasEffects(): boolean {
    return this.equipment.effects.length > 0;
  }

  get hasPopoverEffect(): boolean {
    return this.effectStyle === 'popover' && this.hasEffects;
  }

  get hasBoxEffect(): boolean {
    return this.effectStyle === 'box' && this.hasEffects;
  }

  get showExpandArrow(): boolean {
    return this.hasBoxEffect || this.showEquippedBy;
  }

  get showExpandButton(): boolean {
    return this.hasBoxEffect || this.showEquippedBy;
  }

  get effectId(): string {
    return `${this.equipmentId}effect`;
  }

  get equippedById(): string {
    return `${this.equipmentId}equippedby`;
  }

  get equipmentId(): string {
    return (this.equipment?.name.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() ?? '') + this.UUID;
  }

  get collapseTarget(): string {
    const targets: string[] = [];
    if (this.hasBoxEffect) {
      targets.push(`#${this.effectId}`);
    }
    if (this.showEquippedBy) {
      targets.push(`#${this.equippedById}`);
    }
    return targets.join(', ');
  }
}
