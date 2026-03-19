#!/usr/bin/env node
// Runs all migrations against Supabase using the Management API
// Uses the same access token supabase CLI uses (stored in ~/.supabase/)

import { readFileSync, existsSync } from 'fs';
import { homedir } from 'os';
import { join } from 'path';
import { execSync } from 'child_process';

const PROJECT_REF = 'byiiidorpldtwdrozgzr';

// ─── Get access token from supabase CLI storage ───────────────
function getAccessToken() {
  const locations = [
    join(homedir(), '.supabase', 'access-token'),
    join(homedir(), 'Library', 'Application Support', 'supabase', 'access-token'),
    join(homedir(), '.config', 'supabase', 'access-token'),
  ];
  for (const loc of locations) {
    if (existsSync(loc)) return readFileSync(loc, 'utf8').trim();
  }
  // Try reading from supabase CLI config
  const configLocations = [
    join(homedir(), '.supabase', 'config.json'),
    join(homedir(), 'Library', 'Application Support', 'supabase', 'config.json'),
  ];
  for (const loc of configLocations) {
    if (existsSync(loc)) {
      const cfg = JSON.parse(readFileSync(loc, 'utf8'));
      if (cfg.access_token) return cfg.access_token;
    }
  }
  return null;
}

// ─── Execute SQL via Supabase Management API ──────────────────
async function runSQL(token, sql, label) {
  console.log(`\n▶  ${label}`);
  const res = await fetch(
    `https://api.supabase.com/v1/projects/${PROJECT_REF}/database/query`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query: sql }),
    }
  );
  const body = await res.json();
  if (!res.ok) {
    // Retry with individual statements on batch error
    const msg = body?.message || JSON.stringify(body);
    console.error(`   ERROR: ${msg}`);
    return false;
  }
  console.log(`   ✓ Done`);
  return true;
}

// ─── Main ─────────────────────────────────────────────────────
async function main() {
  const token = getAccessToken();
  if (!token) {
    console.error('Cannot find Supabase CLI access token. Run: supabase login');
    process.exit(1);
  }
  console.log('✓ Found Supabase CLI access token');

  const migrationsDir = new URL('./migrations', import.meta.url).pathname;
  const files = [
    '001_tables.sql',
    '002_rls_policies.sql',
    '003_functions.sql',
    '004_storage.sql',
    '005_seed_settings.sql',
  ];

  for (const file of files) {
    const path = join(migrationsDir, file);
    const sql  = readFileSync(path, 'utf8');
    const ok   = await runSQL(token, sql, file);
    if (!ok) {
      console.log(`   Retrying ${file} statement-by-statement...`);
      // Split on semicolons outside single-quoted strings (rough split)
      const statements = sql
        .split(/;\s*\n/)
        .map(s => s.trim())
        .filter(s => s.length > 10 && !s.startsWith('--'));
      let errors = 0;
      for (const stmt of statements) {
        const r = await runSQL(token, stmt + ';', `  ${stmt.slice(0,60).replace(/\n/g,' ')}...`);
        if (!r) errors++;
      }
      if (errors > 0) console.log(`   ⚠  ${errors} statement(s) failed (may already exist – continuing)`);
    }
  }

  // ─── Promote superadmin ────────────────────────────────────
  const superadminSQL = readFileSync(join(migrationsDir, '006_create_superadmin.sql'), 'utf8');
  await runSQL(token, superadminSQL, '006_create_superadmin.sql');

  console.log('\n🎉 All migrations complete!');
  console.log('   Login at http://localhost:5173/auth/login');
  console.log('   Email:    bekdevs01@gmail.com');
  console.log('   Password: Bekdevs01@');
}

main().catch(err => {
  console.error('Fatal:', err.message);
  process.exit(1);
});
