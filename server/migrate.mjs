import { initDatabase, pool } from './db.mjs'

async function run() {
  console.log('[migrate] Conectando ao PostgreSQL e executando migrations...')
  await initDatabase()
  const { rows } = await pool.query(`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name LIKE 'toca_%'
    ORDER BY table_name
  `)
  console.log('[migrate] Tabelas toca_* verificadas:', rows.map((r) => r.table_name).join(', '))

  const counts = await pool.query(`
    SELECT
      (SELECT COUNT(*)::int FROM toca_accommodations) AS accommodations,
      (SELECT COUNT(*)::int FROM toca_reservations) AS reservations,
      (SELECT COUNT(*)::int FROM toca_reservation_items) AS reservation_items,
      (SELECT COUNT(*)::int FROM toca_date_blocks) AS date_blocks,
      (SELECT COUNT(*)::int FROM toca_financial_entries) AS financial,
      (SELECT COUNT(*)::int FROM toca_events) AS events,
      (SELECT COUNT(*)::int FROM toca_blog_posts) AS blog_posts,
      (SELECT COUNT(*)::int FROM toca_admins) AS admins
  `)
  console.log('[migrate] Registros atuais:', JSON.stringify(counts.rows[0]))
  await pool.end()
}

run().catch(async (err) => {
  console.error('[migrate] ERRO:', err.message)
  try {
    await pool.end()
  } catch {
    // ignore
  }
  process.exit(1)
})
