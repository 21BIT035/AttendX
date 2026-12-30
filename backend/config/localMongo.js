// Local development only. No remote database discovery or reconfiguration.
export const LOCAL_MONGO_URI = 'mongodb://127.0.0.1:27017/attendx?replicaSet=rs0&directConnection=true';
export const LOCAL_ADMIN_URI = 'mongodb://127.0.0.1:27017/admin?directConnection=true';
export const LOCAL_CONFIG = {_id:'rs0', members:[{_id:0, host:'localhost:27017'}]};
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

export async function ensureLocalReplica(admin, {attempts=60, pause=sleep}={}) {
  let hello = await admin.command({hello:1});
  if (hello.setName && hello.setName !== 'rs0') throw Error(`Local MongoDB uses replica set ${hello.setName}, not rs0. Use its existing URI or configure a separate local instance; no changes were made.`);
  if (!hello.setName) {
    if (!hello.isreplicaset) throw Error('MongoDB is running in standalone mode. Add replication.replSetName: rs0 to mongod.cfg and restart the MongoDB service (see LOCAL_SETUP.md).');
    try { await admin.command({replSetInitiate:LOCAL_CONFIG}); }
    catch (error) { if (error.code !== 23 && error.codeName !== 'AlreadyInitialized') throw error; }
  }
  for (let i=0;i<attempts;i++) {
    hello = await admin.command({hello:1});
    if (hello.setName === 'rs0' && hello.isWritablePrimary) return hello;
    if (hello.setName && hello.setName !== 'rs0') throw Error(`Unexpected replica set: ${hello.setName}.`);
    if (i+1 < attempts) await pause(1000);
  }
  throw Error('MongoDB rs0 has not become PRIMARY. Check the MongoDB service and replica set configuration in Compass or mongosh.');
}
