import { describe, it, expect } from 'vitest';
import { validateKnowledgeGraph, validateMapping, mayUpdateMastery, validateVerification, type KnowledgeComponent, type ContentItem, type LearningEvidence } from '../packages/shared-types/src/index';
const am: KnowledgeComponent = {id:'am:fidel:ha',language:'am',kind:'script',prerequisiteIds:[],version:'1.0'};
const om: KnowledgeComponent = {id:'om:qubee:ch',language:'om',kind:'script',prerequisiteIds:[],version:'1.0'};
const item: ContentItem = {id:'i1',language:'am',version:'1.0',status:'approved',authorId:'author1',reviewerId:'reviewer2',skillIds:[am.id]};
const event: LearningEvidence = {eventId:'e1',itemId:'i1',skillId:am.id,responseCorrect:false,reliability:'valid',occurredAt:'2026-01-01T00:00:00Z',modelVersion:'1.0',contentVersion:'1.0'};
describe('Phase 1 contracts',()=>{
 it('accepts a valid graph',()=>expect(validateKnowledgeGraph([am,om])).toEqual([]));
 it('rejects cross-language prerequisite',()=>expect(validateKnowledgeGraph([{...am,prerequisiteIds:[om.id]},om]).some(e=>e.includes('cross-language'))).toBe(true));
 it('rejects missing prerequisite',()=>expect(validateKnowledgeGraph([{...am,prerequisiteIds:['missing']}]).some(e=>e.includes('missing'))).toBe(true));
 it('rejects a cycle',()=>expect(validateKnowledgeGraph([{...am,prerequisiteIds:['am:b']},{...am,id:'am:b',prerequisiteIds:[am.id]}]).some(e=>e.includes('cycle'))).toBe(true));
 it('rejects cross-language mapping',()=>expect(validateMapping({itemId:'i1',skillId:om.id,language:'am',source:'review',contentVersion:'1.0'},item,om)).toContain('cross-language mapping'));
 it('does not update belief on unreliable evidence',()=>{expect(mayUpdateMastery({...event,reliability:'invalid'})).toBe(false);expect(mayUpdateMastery({...event,reliability:'uncertain'})).toBe(false);expect(mayUpdateMastery(event)).toBe(true)});
 it('requires a distinct approved verification item',()=>{expect(validateVerification(item,item,am.id)).toContain('verification item must be distinct');expect(validateVerification(item,{...item,id:'i2',status:'draft'},am.id)).toContain('verification item is not approved');expect(validateVerification(item,{...item,id:'i2'},am.id)).toEqual([])});
});
