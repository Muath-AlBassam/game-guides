import { Injectable } from '@angular/core';
import { DataClientService } from '@shared/api/data-client.service';
import { Utils } from '@shared/utils/utils';
import { StoreKeys, StoreService } from '@shared/services/store.service';
import { EquipmentEffectModel, EquipmentModel } from '@shared/models/equipment.model';

@Injectable({
  providedIn: 'root'
})
export class EquipmentService {

  equipmentsList: EquipmentModel[] = [];
  effectsList: EquipmentEffectModel[] = [];

  constructor(
    private dataClient: DataClientService,
    private store: StoreService
  ) {
    this.dataClient.sheetLoaded$.subscribe(res => {
      if (res) this.fetchData();
    });
  }

  private fetchData(): void {
    this.dataClient.loadData(['EQUIPMENT', 'EQUIPMENT_EFFECT']).then(resMap => {
      this.mapEffects(resMap);
      this.mapEquipments(resMap);
    });
  }

  private mapEffects(resMap: any): void {
    this.effectsList = resMap.get('EQUIPMENT_EFFECT').map((e: any) => ({
      gameCode: e.GAME_CODE,
      equipmentCode: e.EQUIPMENT_CODE,
      type: e.EQUIPMENT_TYPE,
      label: e.LABEL,
      effectCondition: e.EFFECT_CONDITION,
      description: e.DESCRIPTION
    }));
  }

  private mapEquipments(resMap: any): void {
    this.equipmentsList = resMap.get('EQUIPMENT').map((e: any) => ({
      gameCode: e.GAME_CODE,
      code: e.CODE,
      name: e.NAME,
      type: e.TYPE,
      subType: e.SUB_TYPE,
      secondaryStat: e.SECONDARY_STAT,
      imageUrl: Utils.appendRepoUrl(e.IMAGE_URL),
      rarity: e.RARITY,
      effects: this.effectsList
        .filter(eff => eff.gameCode == e.GAME_CODE && eff.equipmentCode == e.CODE && eff.type == e.TYPE)
    }));
  }

  getByType(type: string): EquipmentModel[] {
    const gameCode = this.store.get(StoreKeys.GAME_CODE);
    return this.equipmentsList
      .filter(e => e.gameCode == gameCode && e.type == type);
  }

  getAllOrdered(type: string): EquipmentModel[] {
    return this.getByType(type)
      .sort((a, b) => (a.name > b.name) ? 1 : ((b.name > a.name) ? -1 : 0));
  }

  getOne(code: string, type: string): EquipmentModel | undefined {
    const gameCode = this.store.get(StoreKeys.GAME_CODE);
    return this.equipmentsList
      .find(e => e.gameCode == gameCode && e.code == code && e.type == type);
  }
}
