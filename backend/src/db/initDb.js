import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';
import { getPool } from '../config/db.js';
import { SEED_SERVICE_DESIGNS } from './seedServiceDesigns.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SEED_SERVICES = [
  {
    slug: 'aari-embroidery',
    title: 'Aari Embroidery',
    category: 'Embroidery',
    description:
      'Intricate hand-worked Aari and Maggam embroidery using antique zari, kasab, glass beads, French knots, and pearls tailored for bridal trousseaus and festive silk blouses.',
    estimated_days: 14,
    image_url: '/images/aari-embroidery.jpg',
    is_featured: true,
    sort_order: 1,
  },
  {
    slug: 'machine-embroidery',
    title: 'Machine Embroidery',
    category: 'Embroidery',
    description:
      'Precision computerized and free-motion machine embroidery offering crisp botanical motifs, temple borders, and geometric patterns with consistent stitch density.',
    estimated_days: 5,
    image_url: '/images/bridal-blouse.jpg',
    is_featured: false,
    sort_order: 2,
  },
  {
    slug: 'hand-embroidery',
    title: 'Hand Embroidery',
    category: 'Embroidery',
    description:
      'Artisanal needlework featuring zardosi, mirror work, bullion roses, and shadow work crafted stitch-by-stitch on pure silk, organza, and cotton.',
    estimated_days: 10,
    image_url: '/images/aari-embroidery.jpg',
    is_featured: true,
    sort_order: 3,
  },
  {
    slug: 'fabric-painting',
    title: 'Fabric Painting',
    category: 'Surface Art',
    description:
      'Bespoke hand-painted floral, Kalamkari-inspired, and contemporary motifs on sarees, dupattas, and blouses using colorfast textile pigments.',
    estimated_days: 7,
    image_url: '/images/tailoring-craft.jpg',
    is_featured: false,
    sort_order: 4,
  },
  {
    slug: 'saree-tassel-work',
    title: 'Saree Tassel Work',
    category: 'Saree Finishing',
    description:
      'Traditional and designer kuchu / tassel knotting with silk threads, gold beads, and crochet accents to give every saree pallu an heirloom finish.',
    estimated_days: 3,
    image_url: '/images/saree-tassels.jpg',
    is_featured: true,
    sort_order: 5,
  },
  {
    slug: 'bridal-blouse',
    title: 'Bridal Blouse',
    category: 'Bridal & Blouses',
    description:
      'Custom-drafted bridal blouses with sculpted princess cuts, padded lining, back-hook or dori detailing, and heirloom Aari or zardosi ornamentation.',
    estimated_days: 14,
    image_url: '/images/bridal-blouse.jpg',
    is_featured: true,
    sort_order: 6,
  },
  {
    slug: 'normal-blouse',
    title: 'Normal Blouse',
    category: 'Bridal & Blouses',
    description:
      'Everyday and festive-ready classic blouses tailored to your exact measurements with clean piping, durable lining, and comfortable all-day fit.',
    estimated_days: 4,
    image_url: '/images/tailoring-craft.jpg',
    is_featured: false,
    sort_order: 7,
  },
  {
    slug: 'designer-blouse',
    title: 'Designer Blouse',
    category: 'Bridal & Blouses',
    description:
      'Statement silhouettes including boat necks, high collars, sheer organza sleeves, and ruffled drapes crafted to elevate contemporary and silk sarees.',
    estimated_days: 7,
    image_url: '/images/bridal-blouse.jpg',
    is_featured: true,
    sort_order: 8,
  },
  {
    slug: 'kids-dress',
    title: 'Kids Dress',
    category: 'Bespoke Dresses',
    description:
      'Soft-lined pattu pavadai sets, festive frocks, and ethnic lehengas designed for comfort, movement, and celebratory charm for young girls.',
    estimated_days: 7,
    image_url: '/images/kids-ethnic-dress.jpg',
    is_featured: false,
    sort_order: 9,
  },
  {
    slug: 'mom-and-daughter-dress',
    title: 'Mom & Daughter Dress',
    category: 'Bespoke Dresses',
    description:
      'Thoughtfully coordinated twinning ensembles in matching silks, handloom weaves, and complementary embroidery for weddings, birthdays, and family portraits.',
    estimated_days: 10,
    image_url: '/images/bridal-blouse.jpg',
    is_featured: true,
    sort_order: 10,
  },
  {
    slug: 'saree-converted-dress',
    title: 'Saree Converted Dress',
    category: 'Bespoke Dresses',
    description:
      'Reimagine treasured Kanjivaram, Banarasi, or heirloom sarees into flowing Anarkalis, pleated maxi gowns, or Indo-western skirts without losing the pallu story.',
    estimated_days: 10,
    image_url: '/images/saree-converted-dress.jpg',
    is_featured: true,
    sort_order: 11,
  },
  {
    slug: 'saree-pre-pleating',
    title: 'Saree Pre-Pleating',
    category: 'Saree Finishing',
    description:
      'Steam-pressed box folding and precision pre-pleating tailored to your height and waist so you can drape any silk or organza saree effortlessly in minutes.',
    estimated_days: 2,
    image_url: '/images/tailoring-craft.jpg',
    is_featured: false,
    sort_order: 12,
  },
];

const SEED_GALLERY = [
  {
    title: 'Burgundy Zari Bridal Blouse',
    category: 'Bridal Blouse',
    description: 'Deep burgundy raw silk bridal blouse with antique gold aari work and pearl edging.',
    image_url: '/images/bridal-blouse.jpg',
    is_featured: true,
    sort_order: 1,
  },
  {
    title: 'Khatla Aari Craftsmanship',
    category: 'Aari Embroidery',
    description: 'Hand-stretched wine silk on the wooden aari frame with fine zari and beadwork.',
    image_url: '/images/aari-embroidery.jpg',
    is_featured: true,
    sort_order: 2,
  },
  {
    title: 'Magenta Kanjivaram Kuchu',
    category: 'Saree Tassel Work',
    description: 'Hand-knotted silk tassels with antique gold beads along a rich magenta pallu.',
    image_url: '/images/saree-tassels.jpg',
    is_featured: true,
    sort_order: 3,
  },
  {
    title: 'Sivakasi Atelier Bench',
    category: 'Tailoring',
    description: 'Precision pattern drafting and silk cutting at the Ninila Designs studio.',
    image_url: '/images/tailoring-craft.jpg',
    is_featured: true,
    sort_order: 4,
  },
  {
    title: 'Heirloom Kanjivaram Anarkali',
    category: 'Saree Converted Dress',
    description: 'Vintage burgundy and ivory brocade silk saree transformed into a floor-length gown.',
    image_url: '/images/saree-converted-dress.jpg',
    is_featured: true,
    sort_order: 5,
  },
  {
    title: 'Festive Pattu Pavadai',
    category: 'Kids Dress',
    description: 'Vibrant magenta and antique gold traditional silk ensemble tailored for comfort.',
    image_url: '/images/kids-ethnic-dress.jpg',
    is_featured: true,
    sort_order: 6,
  },
];

export async function seedServiceDesigns(pool = getPool()) {
  // Seed each missing service design, including when a prior initialization
  // stopped partway through. Existing designs and edits are left untouched.
  const servicesRows = await pool.query('SELECT id, slug FROM services');
  const slugToId = new Map(servicesRows.rows.map((r) => [r.slug, r.id]));

  for (const [slug, designs] of Object.entries(SEED_SERVICE_DESIGNS)) {
    const serviceId = slugToId.get(slug);
    if (!serviceId) continue;

    for (let i = 0; i < designs.length; i += 1) {
      const d = designs[i];
      const existingDesign = await pool.query(
        'SELECT id FROM service_designs WHERE service_id = $1 AND design_name = $2 LIMIT 1',
        [serviceId, d.design_name]
      );
      if (existingDesign.rows.length > 0) continue;

      await pool.query(
        `INSERT INTO service_designs (service_id, design_name, category, description, image_url, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [serviceId, d.design_name, d.category, d.description, d.image_url, i + 1]
      );
    }
  }
}

export async function initializeDatabase(pool = getPool()) {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  await pool.query(schemaSql);

  // Seed admin user if none exists
  const existingAdmin = env.adminEmail
    ? await pool.query('SELECT id FROM users WHERE email = $1', [env.adminEmail.trim().toLowerCase()])
    : { rows: [] };
  let adminId = existingAdmin.rows[0]?.id || null;

  if (!adminId && env.adminEmail && env.adminPassword) {
    const passwordHash = await bcrypt.hash(env.adminPassword, 12);
    const adminRes = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, 'admin')
       ON CONFLICT (email) DO NOTHING
       RETURNING id`,
      ['Ninila Atelier Admin', env.adminEmail, passwordHash]
    );
    adminId = adminRes.rows[0]?.id || null;
  }

  // Seed services
  for (const svc of SEED_SERVICES) {
    await pool.query(
      `INSERT INTO services (slug, title, category, description, starting_price, estimated_days, image_url, is_featured, sort_order)
       VALUES ($1, $2, $3, $4, NULL, $5, $6, $7, $8)
       ON CONFLICT (slug) DO NOTHING`,
      [
        svc.slug,
        svc.title,
        svc.category,
        svc.description,
        svc.estimated_days,
        svc.image_url,
        svc.is_featured,
        svc.sort_order,
      ]
    );
  }

  // Seed gallery only if empty
  const galleryCount = await pool.query('SELECT COUNT(*)::int AS count FROM gallery');
  if (galleryCount.rows[0].count === 0) {
    for (const item of SEED_GALLERY) {
      await pool.query(
        `INSERT INTO gallery (title, category, description, image_url, is_featured, sort_order, uploaded_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          item.title,
          item.category,
          item.description,
          item.image_url,
          item.is_featured,
          item.sort_order,
          adminId,
        ]
      );
    }
  }

  await seedServiceDesigns(pool);
  await pool.query(
    `INSERT INTO service_design_categories (service_id, name, sort_order)
     SELECT service_id, category, MIN(sort_order)
     FROM service_designs
     GROUP BY service_id, category
     ON CONFLICT (service_id, name) DO NOTHING`
  );
  await pool.query(
    `INSERT INTO admin_setup_state (id, user_id)
     SELECT 1, id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1
     ON CONFLICT (id) DO NOTHING`
  );
}

// Run directly via CLI: node src/db/initDb.js
if (process.argv[1] && path.resolve(process.argv[1]) === __filename) {
  initializeDatabase()
    .then(() => {
      console.log('Database schema initialized and seeded successfully.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('Database initialization failed:', err);
      process.exit(1);
    });
}
