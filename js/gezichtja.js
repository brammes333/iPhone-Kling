// Nieuwe gezichten komen pas in een scène als de eigenaar ze op een plaatje heeft goedgekeurd (30 december 2026). Tot die tijd speelt het gezicht dat er al was.
// In een rij: { gez: nog('pinch', 'geraakt', 'wauw') }. Zegt hij ja, dan komt 'pinch.geraakt' in JA en staat het nieuwe er overal in één keer in. Het vel met plaatjes maakt stem/regie/gezichten.mjs.
export const JA = new Set(['pinch.lach', 'pinch.boos', 'pinch.beledigd', 'pinch.betrapt', 'pinch.denkt', 'pinch.geraakt', 'sledge.teder', 'sledge.betrapt', 'sledge.gekwetst', 'vinnie.weemoed', 'vinnie.oprecht', 'held.teder', 'kling.verdriet'] /* alle dertien op 31 december 2026: docs/regie/gezichten/ */);
export const nog = (wie, nieuw, nu) => JA.has(`${wie}.${nieuw}`) ? nieuw : nu;
