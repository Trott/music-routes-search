"use strict";

const fs = require("fs");
const individuals = JSON.parse(
  fs.readFileSync(
    process.argv[2] ||
      require.resolve("music-routes-data/data/individuals.json"),
    "utf8",
  ),
);

const lunr = require("lunr");

// threads vs. no threads?

function index(data) {
  return lunr(function () {
    this.ref("id");
    this.field("text");

    data.forEach(function (doc) {
      this.add({ id: doc._id, text: doc.names.join("\n") });
    }, this);
  });
}

const individualIdx = index(individuals);

const path = require("path");

const ifErr = (err) => {
  if (err) throw err;
};

const indexesPath = path.resolve(path.join(__dirname, "..", "indexes"));

fs.writeFile(
  `${indexesPath}/individualIdx.json`,
  JSON.stringify(individualIdx),
  ifErr,
);
