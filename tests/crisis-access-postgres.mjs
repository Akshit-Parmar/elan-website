import {PGlite} from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
const db=new PGlite();
await db.exec(`create role anon;create role authenticated;create schema auth;create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);create function auth.uid() returns uuid language sql as $$select current_setting('test.uid',true)::uuid$$;create table elan_editions(slug text primary key);create table elan_staff(user_id uuid,role text);create table elan_registrations(id uuid primary key,owner_id uuid,edition_slug text,coordinator_name text,status text,amount_paise int,participant_count int);create table elan_attendees(id uuid primary key,registration_id uuid,full_name text);create table elan_payments(registration_id uuid,status text,amount_paise int,currency text);create table elan_audit(actor_id uuid,action text,target text);`);
await db.exec(fs.readFileSync(new URL('../supabase/migrations/20261211081530_crisis_access.sql',import.meta.url),'utf8'));
await db.exec(fs.readFileSync(new URL('../supabase/migrations/20261212052622_expand_crisis_country_teams.sql',import.meta.url),'utf8'));
const admin='00000000-0000-4000-8000-000000000001',staff='00000000-0000-4000-8000-000000000002',user='00000000-0000-4000-8000-000000000003';
await db.exec(`insert into auth.users(id) values('${admin}'),('${staff}'),('${user}');update auth.users set email='delegate@example.test',email_confirmed_at=now() where id='${user}';insert into elan_staff values('${admin}','admin');insert into elan_editions values('2027'),('2028');insert into elan_registrations values('${user}','${user}','2027','Delegate','confirmed',10000,1);insert into elan_attendees values('${user}','${user}','Delegate');`);
async function call(uid,action,data={}){await db.query(`select set_config('test.uid',$1,false)`,[uid]);return (await db.query('select elan_crisis_control($1,$2) as v',[action,JSON.stringify(data)])).rows[0].v}
await call(admin,'event',{room:'ABCDEFGH',edition:'2027',opened:false});
assert.equal((await call(user,'access')).paid,false);
await assert.rejects(()=>call(user,'event',{room:'ABCDEFGH',edition:'2027',opened:true}));
await call(admin,'grant',{user_id:staff,label:'director'});
await assert.rejects(()=>call(staff,'grant',{user_id:user,label:'manager'}));
await call(staff,'assign',{email:'delegate@example.test',registration_id:user,attendee_id:user,seat:'head',country:'IN'});
assert.equal((await call(user,'access')).country,'IN');
await assert.rejects(()=>call(admin,'assign',{email:'unknown@example.test',registration_id:user,attendee_id:user,country:'IN',seat:'finance'}));
await assert.rejects(()=>call(admin,'assign',{email:'delegate@example.test',registration_id:user,attendee_id:admin,country:'IN',seat:'finance'}));
await db.exec(`update auth.users set email_confirmed_at=null where id='${user}'`);
await assert.rejects(()=>call(admin,'assign',{email:'delegate@example.test',registration_id:user,attendee_id:user,country:'IN',seat:'head'}));
await db.exec(`update auth.users set email_confirmed_at=now() where id='${user}'`);
assert.equal((await call(user,'access')).seat,'head');

await db.exec(`insert into elan_payments values('${user}','captured',9999,'INR')`);
assert.equal((await call(user,'access')).paid,false);
await db.exec(`update elan_payments set amount_paise=10000`);
assert.equal((await call(user,'access')).paid,true);
assert.equal((await call(user,'access')).opened,false);
await call(staff,'event',{room:'ABCDEFGH',edition:'2027',opened:true});
assert.equal((await call(user,'access')).opened,true);
assert.deepEqual((await call(user,'access')).humans,['IN']);
await db.exec(`update elan_payments set status='refunded'`);
assert.equal((await call(user,'access')).paid,false);
await call(admin,'grant',{user_id:staff,label:'department'});
assert.equal((await call(staff,'access')).manager,false);
assert.equal((await call(staff,'access')).observer,true);
await assert.rejects(()=>call(staff,'event',{room:'ABCDEFGH',edition:'2027',opened:false}));
await call(admin,'event',{room:'ABCDEFGH',edition:'2028',opened:false});
assert.equal((await call(user,'access')).country,null);
await call(admin,'grant',{user_id:staff,label:''});
await assert.rejects(()=>call(staff,'list'));
await db.exec('set role authenticated');
await assert.rejects(()=>db.query('select * from elan_crisis_event'));
console.log('SQL access checks passed: roles, grant restrictions, assignments, payment amount, refund status, event opening, edition isolation, table permissions.');


await call(admin,'event',{room:'ABCDEFGH',edition:'2027',opened:false});
await call(admin,'assign',{email:'delegate@example.test',registration_id:user,attendee_id:user,seat:'head',country:'CA'});
assert.equal((await call(user,'access')).country,'CA');
await assert.rejects(()=>call(user,'assign',{email:'delegate@example.test',registration_id:user,attendee_id:user,seat:'head',country:'FR'}));
await assert.rejects(()=>call(admin,'assign',{email:'delegate@example.test',registration_id:user,attendee_id:user,seat:'head',country:'XX'}));
await db.exec('reset role');
assert.equal((await db.query('select count(*)::int as n from elan_crisis_countries')).rows[0].n,236);
console.log('PASS: expanded country catalogue, verified assignment and invalid-country protection');

await db.close();
