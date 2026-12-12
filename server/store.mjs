import {databaseStore, localStore} from './publications.mjs';

export function configuredStore(env, development = false) {
  if (env.SUPABASE_URL && env.SUPABASE_SERVICE_ROLE_KEY) {
    return databaseStore(env.SUPABASE_URL,env.SUPABASE_SERVICE_ROLE_KEY);
  }
  if (development && env.MITTENBOX_LOCAL_DATA_DIR) return localStore(env.MITTENBOX_LOCAL_DATA_DIR);
  return null;
}
