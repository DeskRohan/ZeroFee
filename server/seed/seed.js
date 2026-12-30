import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'csv-parse/sync';
import { db, FieldValue } from '../src/config/firebase.js';

const CSV_PATH = path.resolve('..', 'assets', 'java-full-stack-4-months-roadmap.csv');

async function seed() {
  if (!fs.existsSync(CSV_PATH)) {
    throw new Error(`CSV not found at ${CSV_PATH}`);
  }

  const raw = fs.readFileSync(CSV_PATH, 'utf8');
  const records = parse(raw, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });

  const courseId = 'java-full-stack';
  const courseRef = db.collection('courses').doc(courseId);

  await courseRef.set(
    {
      title: 'Java Full Stack',
      slug: courseId,
      description:
        'A 4-month, 16-week structured roadmap covering Core Java, Spring Boot, SQL, React, and System Design — 100% free.',
      category: 'Development',
      level: 'Beginner to Pro',
      thumbnail: '',
      published: true,
      totalLectures: records.length,
      createdAt: FieldValue.serverTimestamp(),
    },
    { merge: true }
  );

  // Batched writes (Firestore limit 500 per batch)
  const chunkSize = 400;
  for (let i = 0; i < records.length; i += chunkSize) {
    const batch = db.batch();
    const slice = records.slice(i, i + chunkSize);
    slice.forEach((row, idx) => {
      const order = i + idx + 1;
      const docId = `${courseId}_lec_${String(order).padStart(3, '0')}`;
      const lecRef = db.collection('lectures').doc(docId);
      batch.set(
        lecRef,
        {
          courseId,
          order,
          month: row.month || row.Month || 'Month 1',
          week: row.week || row.Week || 'Week 1',
          moduleId: row.month || row.Month || 'Month 1',
          weekId: row.week || row.Week || 'Week 1',
          shortTitle: row.short_title || row.shortTitle || row.title || `Lecture ${order}`,
          channel: row.channel || row.Channel || 'YouTube',
          url: row.url || row.URL || '',
          notes: row.notes || row.Notes || '',
        },
        { merge: true }
      );
    });
    await batch.commit();
  }

  console.log(`Seeded "${courseId}" with ${records.length} lectures.`);
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
