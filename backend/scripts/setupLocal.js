import {readFile, writeFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import {LOCAL_MONGO_URI,LOCAL_ADMIN_URI,ensureLocalReplica} from '../config/localMongo.js';

const envPath=fileURLToPath(new URL('../.env',import.meta.url));
const examplePath=fileURLToPath(new URL('../.env.example',import.meta.url));
let client;
try {
  let existing;
  try { existing=dotenv.parse(await readFile(envPath)); } catch(e) { if(e.code!=='ENOENT')throw e; }
  // Never overwrite an existing environment or initialize a different database.
  if(existing && existing.MONGO_URI!==LOCAL_MONGO_URI) {
    throw Error('Existing backend/.env has a different MONGO_URI. It was not changed. For this local setup, set MONGO_URI='+LOCAL_MONGO_URI+' after confirming it points to your intended database.');
  }
  client=new mongoose.mongo.MongoClient(LOCAL_ADMIN_URI,{serverSelectionTimeoutMS:5000,connectTimeoutMS:5000});
  await client.connect();
  await ensureLocalReplica(client.db('admin'));
  console.log('MongoDB rs0 is PRIMARY.');
  if(!existing){
    const contents=(await readFile(examplePath,'utf8')).replace(/^JWT_SECRET=.*$/m,`JWT_SECRET=${randomBytes(48).toString('hex')}`);
    await writeFile(envPath,contents,{flag:'wx'});
    console.log('Created backend/.env with a random JWT secret.');
  } else {
    console.log('Existing backend/.env preserved.');
    if(!existing.JWT_SECRET||existing.JWT_SECRET.length<32||existing.JWT_SECRET.startsWith('replace_')) console.warn('Set a random JWT_SECRET in backend/.env before starting the backend.');
  }
  console.log('MongoDB Compass URI: '+LOCAL_MONGO_URI);
  console.log('For a new database: npm run seed. Then: npm run dev.');
} catch(e){
  console.error('Local setup failed:',e.message);
  console.error('Ensure MongoDB Community Server is installed, running on port 27017 and configured as rs0. See ../LOCAL_SETUP.md.');
  process.exitCode=1;
} finally { if(client)await client.close(); }
