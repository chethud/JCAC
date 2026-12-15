import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";
import assert from "node:assert/strict";
const pg = new PGlite();
try {
  await pg.exec(
    "create role anon;create role authenticated;create schema auth;create schema storage;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql as $$select null::uuid$$;create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);create table storage.objects(bucket_id text,name text);",
  );
  for (const path of ["migrations/202612150001_core.sql", "seed.sql"])
    await pg.exec(fs.readFileSync("supabase/" + path, "utf8"));
  await pg.exec(
    `insert into events(slug,data,published) values('test','{"start":"2099-01-01","registration":"internal","capacity":1}',true);set role anon`,
  );
  assert.equal(
    (await pg.query("select jsonb_array_length(catalog()->'courses') as n"))
      .rows[0].n,
    8,
  );
  const submit = (kind, extra = {}) =>
    pg.query("select submit_request($1,$2)", [
      kind,
      JSON.stringify({
        email: "test@example.com",
        name: "Test",
        phone: "1234567890",
        consent: true,
        ...extra,
      }),
    ]);
  await submit("newsletter_subscribers");
  await assert.rejects(submit("newsletter_subscribers"), /Already submitted/);
  await submit("event_registrations", { attendees: "1", target: "test" });
  await assert.rejects(
    submit("event_registrations", {
      attendees: "1",
      target: "test",
      email: "another@example.com",
    }),
    /Capacity exceeded/,
  );
  await assert.rejects(
    submit("course_enquiries", { age: "12", message: "test", target: "flute" }),
    /Check your details/,
  );
  await submit("course_enquiries", {
    age: "12",
    guardian: "parent",
    message: "test",
    target: "flute",
  });
  await submit("venue_enquiries", {
    target: "vedika",
    date: "2099-01-01",
    type: "test",
    attendees: "2",
  });
  await submit("contact_enquiries", { message: "test", subject: "test" });
  await submit("volunteer_applications", {
    email: "second@example.org",
    message: "test",
    interest: "test",
    availability: "test",
  });
  await assert.rejects(pg.query("select * from contact_enquiries"));
  await pg.exec("set role authenticated");
  assert.equal(
    (await pg.query("select * from event_registrations")).rows.length,
    0,
  );
  console.log("SQL integration passed");
} catch (e) {
  console.error(e.message, e.where, e.position);
  process.exitCode = 1;
} finally {
  await pg.close();
}
