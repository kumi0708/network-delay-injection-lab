import test from 'node:test';
import assert from 'node:assert/strict';
import {simulate, at, summarize} from '../docs/network.mjs';
test('fixed latency delays delivery without reordering',()=>{
 const p=simulate({delay:500,jitter:0,loss:0});assert.equal(at(p,499,false).arrival.length,0);
 assert.equal(at(p,500,false).latest.id,1);
 assert.equal(at(p,10100,false).stale,0);
 assert.deepEqual(summarize(at(p,10100,false).arrival),{median:500,p95:500});
});
test('out-of-order packet rewinds only without filter',()=>{
 const p=simulate({delay:300,jitter:280,loss:0});
 assert.equal(at(p,234,false).latest.id,3);
 assert.equal(at(p,245,false).latest.id,2);
 assert.equal(at(p,245,true).latest.id,3);
 assert.equal(at(p,245,true).blocked,1);
});
test('seeded loss is reproducible and end counts balance',()=>{
 const cfg={delay:0,jitter:0,loss:30},p=simulate(cfg);
 assert.deepEqual(p,simulate(cfg));let a=at(p,10100,false);
 assert.equal(a.dropped.length,22);assert.equal(a.arrival.length,59);assert.equal(a.queue.length,0);
});
test('zero-delay and complete loss extremes',()=>{
 for(const loss of [0,100]){const p=simulate({delay:0,jitter:0,loss});const a=at(p,0,true);assert.equal(a.queue.length,0);assert.equal(a.arrival.length,loss===0?1:0);assert.equal(a.dropped.length,loss===0?0:1);}
 assert.equal(summarize([]),null);
});
