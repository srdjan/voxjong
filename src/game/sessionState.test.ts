import { describe, expect, it } from "vitest";
import {
  createFreshSessionSnapshot,
  restoreSessionSnapshot,
} from "./sessionState";
import { gameUrlStateVersion, parseGameUrlHash, type GameUrlState } from "./urlState";

function removedTileIds(seed: number, pairCount: number): number[] {
  return createFreshSessionSnapshot(seed).deal.removalOrder
    .slice(0, pairCount)
    .flatMap(([firstId, secondId]) => [firstId, secondId])
    .sort((left, right) => left - right);
}

describe("Mahjong session snapshots", () => {
  it("restores the original deal and progress from a version 1 link", () => {
    const state = parseGameUrlHash("#BSFDZYcKCwwTP297jw");
    expect(state).toEqual({
      version: 1,
      seed: 2271560481,
      removedTileIds: [10, 11, 12, 19, 63, 111, 123, 143],
    });

    const restored = restoreSessionSnapshot(state!);
    expect(restored?.seed).toBe(2271560481);
    expect(restored?.deal.tiles.map((tile) => tile.code)).toEqual([
      "Sou3", "Sou8", "Pin1", "Pin2", "Pin8", "Man9", "Man5", "Pin7", "Sou2", "Man6", "Pei", "Sou9",
      "Pin5", "Sou8", "Man5", "Pin8", "Man1", "Man2", "Pin3", "Man3", "Chun", "Shaa", "Sou9", "Pin2",
      "Haku", "Man8", "Ton", "Man4", "Sou5", "Man9", "Pin2", "Pin7", "Pin2", "Pin6", "Ton", "Pin1",
      "Season4", "Pei", "Sou1", "Sou5", "Sou4", "Sou3", "Pin3", "Sou7", "Sou6", "Flower4", "Flower3", "Man4",
      "Sou2", "Sou6", "Ton", "Pin1", "Man8", "Pin8", "Season2", "Hatsu", "Shaa", "Man2", "Man4", "Sou7",
      "Haku", "Sou6", "Sou3", "Pei", "Nan", "Pin1", "Man8", "Sou9", "Man8", "Man9", "Sou3", "Sou7",
      "Hatsu", "Man7", "Pin9", "Man1", "Sou1", "Pin6", "Sou2", "Pin8", "Pin9", "Shaa", "Sou5", "Pin7",
      "Sou7", "Chun", "Sou8", "Pin3", "Sou6", "Man7", "Shaa", "Man1", "Nan", "Pin9", "Pin4", "Sou8",
      "Man6", "Season1", "Sou5", "Chun", "Pin4", "Man9", "Pei", "Sou1", "Man3", "Man4", "Sou1", "Sou4",
      "Flower1", "Pin4", "Nan", "Man3", "Man1", "Sou2", "Man7", "Man6", "Hatsu", "Sou4", "Flower2", "Haku",
      "Man6", "Pin7", "Man3", "Pin5", "Hatsu", "Sou4", "Ton", "Man5", "Man2", "Haku", "Man2", "Man5",
      "Pin5", "Pin3", "Pin9", "Pin4", "Nan", "Chun", "Season3", "Pin5", "Pin6", "Man7", "Pin6", "Sou9",
    ]);
    expect(restored?.deal.tiles.filter((tile) => tile.removed).map((tile) => tile.id))
      .toEqual([10, 11, 12, 19, 63, 111, 123, 143]);
  });

  it("recreates the same deal from the same seed", () => {
    const first = createFreshSessionSnapshot(0x12345678);
    const second = createFreshSessionSnapshot(0x12345678);

    expect(second.deal.tiles).toEqual(first.deal.tiles);
    expect(second.deal.removalOrder).toEqual(first.deal.removalOrder);
  });

  it("restores removed tiles", () => {
    const seed = 0x87654321;
    const removedIds = removedTileIds(seed, 4);
    const state: GameUrlState = {
      version: gameUrlStateVersion,
      seed,
      removedTileIds: removedIds,
    };

    const restored = restoreSessionSnapshot(state);
    expect(restored).not.toBeNull();
    expect(
      restored?.deal.tiles
        .filter((tile) => tile.removed)
        .map((tile) => tile.id)
        .sort((left, right) => left - right)
    ).toEqual(removedIds);
  });

  it.each([
    { name: "two flowers", removedTileIds: [45, 46] },
    { name: "two Sou3 and two Sou8", removedTileIds: [0, 1, 13, 41] },
  ])("restores seed 2271560481 with $name", ({ removedTileIds: ids }) => {
    const snapshot = restoreSessionSnapshot({
      version: gameUrlStateVersion,
      seed: 2271560481,
      removedTileIds: ids,
    });

    expect(
      snapshot?.deal.tiles
        .filter((tile) => tile.removed)
        .map((tile) => tile.id)
        .sort((left, right) => left - right)
    ).toEqual(ids);
  });

  it.each([
    { name: "one Sou3 and one Sou8", removedTileIds: [0, 1] },
    { name: "a duplicate ID", removedTileIds: [0, 0] },
    { name: "an ID outside the deal", removedTileIds: [0, 144] },
  ])("rejects seed 2271560481 with $name", ({ removedTileIds: ids }) => {
    expect(
      restoreSessionSnapshot({
        version: gameUrlStateVersion,
        seed: 2271560481,
        removedTileIds: ids,
      })
    ).toBeNull();
  });

  it("rejects a removed set that cannot be partitioned into pairs", () => {
    const seed = 0x13572468;
    const [unpairedTileId] = removedTileIds(seed, 1);
    expect(unpairedTileId).toBeDefined();

    const state: GameUrlState = {
      version: gameUrlStateVersion,
      seed,
      removedTileIds: [unpairedTileId!],
    };

    expect(restoreSessionSnapshot(state)).toBeNull();
  });
});
