import test from 'node:test';
import assert from 'node:assert/strict';
import {ensureLocalReplica,LOCAL_CONFIG,LOCAL_MONGO_URI} from '../config/localMongo.js';
const primary={setName:'rs0',isWritablePrimary:true};
const opts={attempts:3,pause:async()=>{}};
function mock(hellos,initError){const calls=[];return {calls,async command(cmd){calls.push(cmd);if(cmd.hello)return hellos.shift()??primary;if(cmd.replSetInitiate){if(initError)throw initError;return {ok:1}}throw Error('Unknown command');}};}
test('initialize unconfigured replica and wait for PRIMARY',async()=>{const a=mock([{isreplicaset:true},{setName:'rs0',isWritablePrimary:false},primary]);assert.equal(await ensureLocalReplica(a,opts),primary);assert.deepEqual(a.calls[1],{replSetInitiate:LOCAL_CONFIG});assert.match(LOCAL_MONGO_URI,/replicaSet=rs0&directConnection=true/)});
test('already initialized replica is not reconfigured',async()=>{const a=mock([primary,primary]);await ensureLocalReplica(a,opts);assert.ok(a.calls.every(c=>c.hello));});
test('standalone and different replica are rejected without changes',async()=>{for(const h of [{isWritablePrimary:true},{setName:'other'}]){const a=mock([h]);await assert.rejects(ensureLocalReplica(a,opts),/standalone|not rs0/);assert.equal(a.calls.length,1);}});
test('initialization race handles AlreadyInitialized',async()=>{const a=mock([{isreplicaset:true},primary],{code:23});assert.equal(await ensureLocalReplica(a,opts),primary);});
test('bounded primary wait returns meaningful error',async()=>{const a=mock(Array.from({length:4},()=>({setName:'rs0',isWritablePrimary:false})));await assert.rejects(ensureLocalReplica(a,opts),/not become PRIMARY/);});
