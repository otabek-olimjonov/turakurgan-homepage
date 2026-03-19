// Creates the superadmin user via Supabase Auth, then promotes them
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://byiiidorpldtwdrozgzr.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJ5aWlpZG9ycGxkdHdkcm96Z3pyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM4NTU1OTEsImV4cCI6MjA4OTQzMTU5MX0.8K3F_oKGZMCMBpcMVO-BGWF3MjVvlSrkf1DXQS0fHJA'
);

const EMAIL    = 'bekdevs01@gmail.com';
const PASSWORD = 'Bekdevs01@';
const FULLNAME = 'Administrator';

async function main() {
  console.log('1. Signing up user...');
  const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
    email: EMAIL,
    password: PASSWORD,
    options: { data: { full_name: FULLNAME, role: 'superadmin' } },
  });

  if (signUpError) {
    // If user already exists, sign in to get the UUID
    if (signUpError.message.includes('already registered') || signUpError.message.includes('already been registered')) {
      console.log('   User already exists, signing in to get UUID...');
      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: EMAIL,
        password: PASSWORD,
      });
      if (signInError) throw signInError;
      const userId = signInData.user?.id;
      console.log(`   UUID: ${userId}`);
      await promoteToSuperadmin(userId);
      return;
    }
    throw signUpError;
  }

  const userId = signUpData.user?.id;
  if (!userId) throw new Error('No user ID returned from signUp');
  console.log(`   UUID: ${userId}`);

  // Wait a moment for the trigger to create the profile row
  await new Promise(r => setTimeout(r, 1500));
  await promoteToSuperadmin(userId);
}

async function promoteToSuperadmin(userId) {
  console.log('2. Promoting to superadmin...');

  // Upsert profile with superadmin role (in case trigger hasn't fired yet)
  const { error } = await supabase
    .from('profiles')
    .upsert({ id: userId, role: 'superadmin', is_active: true, full_name: FULLNAME }, {
      onConflict: 'id',
    });

  if (error) {
    console.error('   Could not update profile via anon key (RLS).');
    console.log('\n   Run this SQL in Supabase SQL Editor instead:');
    console.log(`
   UPDATE public.profiles
   SET role = 'superadmin', is_active = true, full_name = '${FULLNAME}'
   WHERE id = '${userId}';
   
   -- If profile row does not exist yet:
   INSERT INTO public.profiles (id, role, is_active, full_name)
   VALUES ('${userId}', 'superadmin', true, '${FULLNAME}')
   ON CONFLICT (id) DO UPDATE
   SET role = 'superadmin', is_active = true;
    `);
    return;
  }

  console.log('✓ Done! Superadmin account created.');
  console.log(`  Email:    ${EMAIL}`);
  console.log(`  Password: ${PASSWORD}`);
  console.log(`  UUID:     ${userId}`);
  console.log('\n  Log in at: http://localhost:5173/auth/login');
}

main().catch(err => console.error('Error:', err.message));
