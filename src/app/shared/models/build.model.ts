export interface BuildLoadoutModel {
  gameCode: string;
  character: string;
  loadouts: {
    id: string,
    weapons: { name: string; level: string; }[];
    sets: { name: string; equippedPieces: string; }[];
  }[]
}

export interface BuildFlatModel {
  gameCode: string;
  character: string;
  type: string;
  name: string;
  loadout: string;

  // EXTRA_FIELDS
  [key: string]: unknown;
}