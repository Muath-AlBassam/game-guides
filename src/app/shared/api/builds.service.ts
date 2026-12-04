import { Injectable } from '@angular/core';
import { DataClientService } from '@shared/api/data-client.service';
import { Utils } from '@shared/utils/utils';
import { StoreKeys, StoreService } from '@shared/services/store.service';
import { BuildFlatModel, BuildLoadoutModel } from '@shared/models/build.model';

@Injectable({
  providedIn: 'root'
})
export class BuildsService {

  flatList: BuildFlatModel[] = [];
  buildsLoadoutsList: BuildLoadoutModel[] = [];


  constructor(
    private dataClient: DataClientService,
    private store: StoreService
  ) {
    this.dataClient.sheetLoaded$.subscribe(res => {
      if (res) this.fetchData();
    });
  }

  private fetchData(): void {
    this.dataClient.loadData('BUILDS').then(builds => {
      this.flatList = builds.map((b: any) => ({
        gameCode: b.GAME_CODE,
        character: b.CHARACTER_CODE,
        type: b.TYPE,
        name: b.NAME,
        loadout: b.LOADOUT,
        ...(b.EXTRA_FIELDS ? JSON.parse(b.EXTRA_FIELDS) : {})
      }));
      this.convertToLoadoutList();
    });
  }

  private convertToLoadoutList(): void {
    const grouped = Utils.groupBy(this.flatList, 'gameCode', 'character');
    grouped.forEach((val: BuildFlatModel[], key) => {
      const loadoutIds = [...new Set(val.map((v: BuildFlatModel) => v.loadout))];
      this.buildsLoadoutsList.push({
        gameCode: val[0].gameCode,
        character: val[0].character,
        loadouts: loadoutIds.map(id => {
          return {
            id: id,
            weapons: val
              .filter((w: any) => w.type === 'WEAPON' && w.loadout == id)
              ?.map((w: any) => ({
                name: w.name
              })),
            sets: val
              .filter((s: any) => s.type === 'SET' && s.loadout == id)
              ?.map((s: any) => ({
                name: s.name,
                equippedPieces: String(s['equippedPieces'])
              }))
          }
        })
      });
    });
  }
  getByCharacter(characterName: string): BuildLoadoutModel | undefined {
    const gameCode = this.store.get(StoreKeys.GAME_CODE);
    return this.buildsLoadoutsList
      .find(b => b.gameCode == gameCode && b.character == characterName);
  }

  getEquippedBy(name: string, type: 'WEAPON' | 'SET'): string[] {
    const gameCode = this.store.get(StoreKeys.GAME_CODE);
    return this.flatList
      .filter(b => b.gameCode == gameCode && b.type == type && b.name == name)
      .map(b => b.character);
  }

  /*
  countBySet(set: any) {
    const gameCode = this.store.get(StoreKeys.GAME_CODE);
    return this.flatList
      .filter(b => b.gameCode == gameCode && b.type == 'SET' && b.name == set)
      .length;
  }
  */
}
