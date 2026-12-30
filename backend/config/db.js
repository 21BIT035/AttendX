import mongoose from 'mongoose';
import {Institution} from '../models/index.js';
export async function connect(){
  if(!process.env.MONGO_URI)throw Error('MONGO_URI is missing. Run npm run setup:local or configure backend/.env.');
  try {
    await mongoose.connect(process.env.MONGO_URI,{serverSelectionTimeoutMS:10000});
    const hello=await mongoose.connection.db.admin().command({hello:1});
    if(!hello.setName&&hello.msg!=='isdbgrid')throw Error('MongoDB replica set required for attendance transactions. See LOCAL_SETUP.md.');
    await Promise.all(Object.values(mongoose.models).map(m=>m.init()));
    console.log('MongoDB connected:',mongoose.connection.name);
  } catch(error){
    await mongoose.disconnect();
    console.error('MongoDB connection failed. Check the local MongoDB service, rs0 PRIMARY status and MONGO_URI in backend/.env.');
    throw error;
  }
}
// All institutional writes serialize on one revision record; transactions retry transient conflicts.
export async function write(fn){return mongoose.connection.transaction(async session=>{const config=await Institution.findOneAndUpdate({_id:'campus'},{$inc:{revision:1}},{new:true,session});if(!config)throw Object.assign(Error('Run seed first.'),{status:503});return fn(session,config)});}
export async function read(fn){return mongoose.connection.transaction(fn,{readPreference:'primary',readConcern:{level:'snapshot'}})}
