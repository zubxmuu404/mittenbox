import {databaseStore} from '../../../server/publications.mjs';
import {edgeHandler} from './handler.mjs';

const url = Deno.env.get('SUPABASE_URL');
const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
const store = url && key ? databaseStore(url,key) : null;
Deno.serve(edgeHandler(store));
