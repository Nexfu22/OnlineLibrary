/* storage.js - the only file that touches localStorage.
   Each table is one key holding a JSON array of records, e.g. "onlineLibrary_books". */

const KEY_PREFIX = "onlineLibrary_";
const BOOK_CATEGORIES = ["Fiction", "Science", "History", "Technology", "Biography", "Psychology"];

function getAll(table) {
  const text = localStorage.getItem(KEY_PREFIX + table);
  if (text === null) return [];
  try {
    const data = JSON.parse(text);
    if (Array.isArray(data)) return data;
  } catch (error) {
    // the saved text was damaged, so start with an empty table
  }
  return [];
}

function saveAll(table, records) {
  localStorage.setItem(KEY_PREFIX + table, JSON.stringify(records));
}

// The counter has its own key, so an id is never reused after a delete.
function nextId(table) {
  const key = KEY_PREFIX + table + "_nextId";
  let id = Number(localStorage.getItem(key));
  if (isNaN(id) || id < 1) {
    // no counter yet: start after the biggest id already saved
    id = 1;
    const records = getAll(table);
    for (let i = 0; i < records.length; i++) {
      if (records[i].id >= id) id = records[i].id + 1;
    }
  }
  localStorage.setItem(key, id + 1);
  return id;
}

function getById(table, id) {
  return getAll(table).find((record) => record.id === Number(id)) || null;
}

function insert(table, record) {
  const newRecord = Object.assign({ id: nextId(table) }, record);
  saveAll(table, getAll(table).concat(newRecord));
  return newRecord;
}

// Copies the changes onto the record. The id never changes.
function update(table, id, changes) {
  const records = getAll(table);
  const record = records.find((r) => r.id === Number(id));
  if (!record) return null;
  Object.assign(record, changes);
  record.id = Number(id);
  saveAll(table, records);
  return record;
}

function remove(table, id) {
  const records = getAll(table);
  const kept = records.filter((record) => record.id !== Number(id));
  saveAll(table, kept);
  return kept.length < records.length;
}

// Returns the records for which test(record) is true.
function find(table, test) {
  return getAll(table).filter(test);
}
