function createMemoryDb() {
  const collections = new Map();

  function col(name) {
    if (!collections.has(name)) collections.set(name, []);
    return collections.get(name);
  }

  function clone(x) {
    return x ? JSON.parse(JSON.stringify(x)) : x;
  }

  function matches(doc, query) {
    if (!query || Object.keys(query).length === 0) return true;
    return Object.entries(query).every(([k, v]) => {
      if (!doc) return false;
      if (k === '_id') return String(doc._id) === String(v);
      return doc[k] === v;
    });
  }

  function sortDocs(docs, sortSpec) {
    const entries = Object.entries(sortSpec || {});
    if (!entries.length) return docs;
    const [[field, dir]] = entries;
    const factor = dir === -1 ? -1 : 1;
    return docs.slice().sort((a, b) => {
      const av = a?.[field];
      const bv = b?.[field];
      if (av === bv) return 0;
      return av > bv ? factor : -factor;
    });
  }

  return {
    collection(name) {
      return {
        async findOne(query) {
          const found = col(name).find((d) => matches(d, query));
          return clone(found) || null;
        },
        async insertOne(doc) {
          const d = { ...clone(doc) };
          if (!d._id) d._id = String(Date.now()) + Math.random().toString(16).slice(2);
          col(name).push(d);
          return { insertedId: d._id };
        },
        async updateOne(filter, update, options = {}) {
          const docs = col(name);
          const idx = docs.findIndex((d) => matches(d, filter));
          const upsert = !!options.upsert;
          const $set = update?.$set || {};
          const $setOnInsert = update?.$setOnInsert || {};

          if (idx === -1) {
            if (!upsert) return { matchedCount: 0, modifiedCount: 0, upsertedCount: 0 };
            const inserted = { ...clone($setOnInsert), ...clone($set), ...clone(filter) };
            if (!inserted._id) inserted._id = String(Date.now()) + Math.random().toString(16).slice(2);
            docs.push(inserted);
            return { matchedCount: 0, modifiedCount: 0, upsertedCount: 1, upsertedId: inserted._id };
          }

          docs[idx] = { ...docs[idx], ...clone($set) };
          return { matchedCount: 1, modifiedCount: 1, upsertedCount: 0 };
        },
        async countDocuments(query = {}) {
          return col(name).filter((d) => matches(d, query)).length;
        },
        async deleteOne(filter) {
          const docs = col(name);
          const idx = docs.findIndex((d) => matches(d, filter));
          if (idx === -1) return { deletedCount: 0 };
          docs.splice(idx, 1);
          return { deletedCount: 1 };
        },
        find(query = {}) {
          let result = col(name).filter((d) => matches(d, query));
          const chain = {
            sort(spec) {
              result = sortDocs(result, spec);
              return chain;
            },
            async toArray() {
              return clone(result);
            },
          };
          return chain;
        },
      };
    },
  };
}

module.exports = { createMemoryDb };

