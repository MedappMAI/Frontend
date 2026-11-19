const { DatabaseSync } = require('node:sqlite');

const objectsSql = 'SELECT id, name, type FROM objects ORDER BY id';
const classesSql = 'SELECT id_object, id_class FROM object_classes';
const membersSql = 'SELECT interaction_id, object_id FROM interactions_objects ORDER BY object_id';
const interactionsSql = 'SELECT id, comment, level FROM interactions ORDER BY id';

function readDatabase(file, read) {
  const db = new DatabaseSync(file, { readOnly: true, timeout: 2000 });
  try {
    db.exec('BEGIN');
    return read(db);
  } finally {
    db.close();
  }
}

function validateDatabase(file) {
  readDatabase(file, (db) => {
    for (const sql of [objectsSql, classesSql, membersSql, interactionsSql]) db.prepare(sql);
  });
}

function listObjects(file) {
  return readDatabase(file, (db) => db.prepare(objectsSql).all());
}

function checkInteractions(file, names) {
  return readDatabase(file, (db) => {
    const normalize = (name) => name.trim().toLowerCase();
    const requested = new Map(names.map((name) => [normalize(name), name]));
    const byName = new Map();
    const objects = new Map();
    for (const object of db.prepare(objectsSql).all()) {
      objects.set(object.id, object);
      const key = normalize(object.name);
      if (!byName.has(key)) byName.set(key, []);
      byName.get(key).push(object);
    }

    const missing = [...requested].filter(([key]) => !byName.has(key)).map(([, name]) => name).sort();
    if (missing.length) return { detail: { message: 'Объекты не найдены', missing } };

    const selected = [...requested.keys()].flatMap((key) => byName.get(key));
    if (selected.length < 2) return { interactions: [] };

    const keys = new Map(selected.map(({ id }) => [id, new Set([id])]));
    for (const { id_object, id_class } of db.prepare(classesSql).all()) {
      keys.get(id_object)?.add(id_class);
    }

    const members = new Map();
    for (const { interaction_id, object_id } of db.prepare(membersSql).all()) {
      if (!members.has(interaction_id)) members.set(interaction_id, new Set());
      members.get(interaction_id).add(object_id);
    }
    const rules = db.prepare(interactionsSql).all().map((interaction) => ({
      interaction,
      ids: [...(members.get(interaction.id) ?? [])]
    }));
    const matches = [];
    for (let i = 0; i < selected.length; i++) {
      const first = keys.get(selected[i].id);
      for (let j = i + 1; j < selected.length; j++) {
        const second = keys.get(selected[j].id);
        for (const { interaction, ids } of rules) {
          if (ids.some((id) => first.has(id)) && ids.some((id) => second.has(id)) &&
              ids.every((id) => first.has(id) || second.has(id))) {
            const participants = ids.map((id) => objects.get(id));
            if (participants.includes(undefined)) throw new Error('В базе данных отсутствует участник взаимодействия.');
            matches.push({ interaction, participants });
          }
        }
      }
    }
    return { interactions: matches };
  });
}

module.exports = { validateDatabase, listObjects, checkInteractions };
