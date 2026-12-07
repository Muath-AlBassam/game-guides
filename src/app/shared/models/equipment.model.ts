import { SafeHtml } from "@angular/platform-browser";

export interface EquipmentModel {
  gameCode: string;
  code: string;
  name: string;
  type: string;
  subType: string;
  secondaryStat: string;
  imageUrl: string;
  rarity: string;
  effects: EquipmentEffectModel[];
}

export interface EquipmentEffectModel {
  gameCode: string;
  equipmentCode: string;
  type: string;
  label: string;
  effectCondition: string;
  description: string;
  formattedDescription?: SafeHtml
}