#!/usr/bin/env node
// Wrapper to start expo web from the apps/expo directory
const { execFileSync } = require('child_process')
const path = require('path')

const expoDir = path.join(__dirname, 'apps', 'expo')
const expoCli = path.join(__dirname, 'node_modules', 'expo', 'bin', 'cli')

process.chdir(expoDir)

require(expoCli)
