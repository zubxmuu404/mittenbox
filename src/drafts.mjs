let database;
function openDatabase() {
  database ??= new Promise((resolve,reject) => {
    const request = indexedDB.open('mittenbox-drafts',1);
    request.onupgradeneeded = () => request.result.createObjectStore('drafts');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return database;
}
async function draftTransaction(mode,run) {
  const db = await openDatabase();
  return new Promise((resolve,reject) => {
    const tx = db.transaction('drafts',mode);
    const request = run(tx.objectStore('drafts'));
    tx.oncomplete = () => resolve(request.result);
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}
export const readDraft = () => draftTransaction('readonly',store=>store.get('current'));
export const saveDraft = draft => draftTransaction('readwrite',store=>store.put(draft,'current'));
