export type LanguageCode = 'am' | 'om';
export type EvidenceReliability = 'valid' | 'uncertain' | 'invalid';
export type ContentStatus = 'draft' | 'in_review' | 'approved' | 'published';
export type SkillKind = 'script' | 'word' | 'sentence';
export interface Language { code: LanguageCode; name: string; script: 'Ethiopic' | 'Latin'; }
export interface KnowledgeComponent { id: string; language: LanguageCode; kind: SkillKind; prerequisiteIds: string[]; version: string; }
export interface ItemSkillMapping { itemId: string; skillId: string; language: LanguageCode; source: string; reviewerId?: string; contentVersion: string; }
export interface ContentItem { id: string; language: LanguageCode; version: string; status: ContentStatus; authorId: string; reviewerId?: string; skillIds: string[]; }
export interface LearningEvidence { eventId: string; itemId: string; skillId: string; responseCorrect: boolean | null; reliability: EvidenceReliability; occurredAt: string; modelVersion: string; contentVersion: string; }
export interface LearnerBelief { skillId: string; probability: number; modelVersion: string; updatedAt: string; }
export interface DiagnosticResult { targetSkillId: string; probeItemId?: string; rationale: string; modelVersion: string; }
export interface Intervention { targetSkillId: string; teachingItemId: string; contentVersion: string; }
export interface VerificationResult { targetSkillId: string; practiceItemId: string; verificationItemId?: string; verified: boolean; }
export interface ContentPack { language: LanguageCode; version: string; checksum: string; items: ContentItem[]; }

export function validateKnowledgeGraph(components: KnowledgeComponent[]): string[] {
  const errors: string[] = [];
  const byId = new Map<string, KnowledgeComponent>();
  for (const c of components) {
    if (byId.has(c.id)) errors.push(`duplicate skill: ${c.id}`);
    byId.set(c.id, c);
  }
  for (const c of components) for (const id of c.prerequisiteIds) {
    const prerequisite = byId.get(id);
    if (!prerequisite) errors.push(`missing prerequisite: ${c.id} -> ${id}`);
    else if (prerequisite.language !== c.language) errors.push(`cross-language prerequisite: ${c.id} -> ${id}`);
  }
  const visiting = new Set<string>(); const visited = new Set<string>();
  function visit(id: string): void {
    if (visiting.has(id)) { errors.push(`cycle involving ${id}`); return; }
    if (visited.has(id)) return;
    visiting.add(id);
    for (const parent of byId.get(id)?.prerequisiteIds ?? []) if (byId.has(parent)) visit(parent);
    visiting.delete(id); visited.add(id);
  }
  for (const id of byId.keys()) visit(id);
  return errors;
}
export function validateMapping(mapping: ItemSkillMapping, item: ContentItem, skill: KnowledgeComponent): string[] {
  const errors: string[] = [];
  if (mapping.itemId !== item.id || mapping.skillId !== skill.id) errors.push('mapping reference mismatch');
  if (mapping.language !== item.language || mapping.language !== skill.language) errors.push('cross-language mapping');
  if (mapping.contentVersion !== item.version) errors.push('content version mismatch');
  if (!mapping.source.trim()) errors.push('mapping provenance missing');
  return errors;
}
export function mayUpdateMastery(evidence: LearningEvidence): boolean {
  return evidence.reliability === 'valid' && evidence.responseCorrect !== null;
}
export function validateVerification(practice: ContentItem, verification: ContentItem | undefined, skillId: string): string[] {
  if (!verification) return ['no approved verification item'];
  const errors: string[] = [];
  if (practice.id === verification.id) errors.push('verification item must be distinct');
  if (verification.status !== 'approved' && verification.status !== 'published') errors.push('verification item is not approved');
  if (practice.language !== verification.language) errors.push('verification language mismatch');
  if (!verification.skillIds.includes(skillId)) errors.push('verification does not target skill');
  return errors;
}
