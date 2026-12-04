export interface BuildLoadoutModel {
  gameCode: string;
  character: string;
  loadouts: {
    id: number,
    weapons: { name: string; }[];
    sets: { name: string; equippedPieces: string; }[];
  }[]
}

export interface BuildFlatModel {
  gameCode: string;
  character: string;
  type: string;
  name: string;
  loadout: number;

  // EXTRA_FIELDS
  [key: string]: unknown;
}