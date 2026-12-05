'use strict'

// This runs before any code from the proposed package is installed or loaded.
const fs = require('node:fs')
const crypto = require('node:crypto')
const assert = require('node:assert/strict')
const { execFileSync } = require('node:child_process')

async function main () {
  const lock = JSON.parse(fs.readFileSync('package-lock.json', 'utf8'))
  const entry = lock.packages['node_modules/music-routes-data']
  const url = new URL(entry.resolved)
  assert.equal(url.origin, 'https://registry.npmjs.org')
  assert.ok(url.pathname.startsWith('/music-routes-data/-/'))
  const response = await fetch(url, { redirect: 'error' })
  assert.ok(response.ok, `Registry returned ${response.status}`)
  const archive = Buffer.from(await response.arrayBuffer())
  const integrity = entry.integrity.split(/\s+/).filter((value) => value.startsWith('sha512-'))
  assert.ok(integrity.length > 0, 'Expected SHA-512 registry integrity')
  const digest = crypto.createHash('sha512').update(archive).digest('base64')
  assert.ok(integrity.includes(`sha512-${digest}`), 'Tarball integrity mismatch')
  // Extract just this member to stdout, never package code or archive paths.
  const json = execFileSync('tar', ['-xzOf', '-', 'package/data/individuals.json'], {
    input: archive,
    maxBuffer: 100 * 1024 * 1024
  })
  const individuals = JSON.parse(json)
  assert.ok(Array.isArray(individuals))
  const ids = new Set()
  for (const individual of individuals) {
    assert.equal(typeof individual._id, 'string')
    assert.ok(!ids.has(individual._id), 'Duplicate individual ID')
    ids.add(individual._id)
    assert.ok(Array.isArray(individual.names) && individual.names.length > 0)
    assert.ok(individual.names.every((name) => typeof name === 'string' && name.trim().length > 0))
  }
  fs.writeFileSync(process.argv[2], json)
}

main().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
