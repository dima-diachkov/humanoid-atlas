import { describe, expect, it } from 'vitest';
import {
  commercialSolutions,
  kneeArchitectures,
  kneeClaims,
  kneeEntityIds,
  kneeProblems,
  kneeRelationships,
  kneeSources,
  massReductionPaths,
  materialDependencies,
  researchDevelopments,
} from './kneeDrive';

function duplicates(ids: string[]) {
  return ids.filter((id, index) => ids.indexOf(id) !== index);
}

const sourceIds = new Set(kneeSources.map((source) => source.id));
const claimIds = new Set(kneeClaims.map((claim) => claim.id));

describe('knee-drive research data', () => {
  it('keeps IDs unique inside each entity collection', () => {
    const collections = [
      kneeSources,
      kneeClaims,
      kneeArchitectures,
      commercialSolutions,
      researchDevelopments,
      materialDependencies,
      kneeProblems,
      massReductionPaths,
      kneeRelationships,
    ];

    collections.forEach((collection) => {
      expect(duplicates(collection.map((item) => item.id))).toEqual([]);
    });
  });

  it('keeps the MVP sample within the requested bounds', () => {
    expect(commercialSolutions.length).toBeGreaterThanOrEqual(6);
    expect(commercialSolutions.length).toBeLessThanOrEqual(10);
    expect(researchDevelopments.length).toBeGreaterThanOrEqual(3);
    expect(researchDevelopments.length).toBeLessThanOrEqual(5);
  });

  it('requires sources for non-hypothetical claims and commercial or research records', () => {
    kneeClaims.filter((claim) => claim.status !== 'hypothesis').forEach((claim) => {
      expect(claim.sourceIds.length, claim.id).toBeGreaterThan(0);
    });
    commercialSolutions.forEach((solution) => expect(solution.sourceIds.length, solution.id).toBeGreaterThan(0));
    researchDevelopments.forEach((item) => expect(item.sourceIds.length, item.id).toBeGreaterThan(0));
  });

  it('resolves every source reference', () => {
    const records = [
      ...kneeClaims,
      ...commercialSolutions,
      ...researchDevelopments,
      ...materialDependencies,
      ...massReductionPaths,
      ...kneeRelationships,
    ];
    records.forEach((record) => {
      record.sourceIds.forEach((sourceId) => expect(sourceIds.has(sourceId), `${record.id} -> ${sourceId}`).toBe(true));
    });
  });

  it('resolves claim and relationship targets', () => {
    kneeArchitectures.forEach((architecture) => {
      architecture.claimIds.forEach((claimId) => expect(claimIds.has(claimId), `${architecture.id} -> ${claimId}`).toBe(true));
    });
    kneeProblems.forEach((problem) => {
      problem.claimIds.forEach((claimId) => expect(claimIds.has(claimId), `${problem.id} -> ${claimId}`).toBe(true));
    });
    kneeRelationships.forEach((relationship) => {
      expect(kneeEntityIds.has(relationship.fromId), relationship.id).toBe(true);
      expect(kneeEntityIds.has(relationship.toId), relationship.id).toBe(true);
    });
  });
});
