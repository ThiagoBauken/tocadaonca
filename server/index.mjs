import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { requireAdmin, signSessionToken, verifyPassword } from './auth.mjs'
import { initDatabase, pool } from './db.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '..', 'dist')

const app = express()
app.use(cors())
app.use(express.json({ limit: '12mb' })) // supports uploaded blog/event images

function fmtDate(d) {
  if (!d) return undefined
  if (typeof d === 'string') return d.slice(0, 10)
  return d.toISOString().slice(0, 10)
}

function mapReservation(r) {
  return {
    id: r.id,
    createdAt: fmtDate(r.created_at),
    guestName: r.guest_name,
    guestPhone: r.guest_phone,
    guestEmail: r.guest_email,
    category: r.category,
    unitId: r.unit_id || undefined,
    serviceName: r.service_name,
    checkIn: fmtDate(r.check_in),
    checkOut: fmtDate(r.check_out),
    guests: Number(r.guests),
    totalAmount: Number(r.total_amount),
    paidAmount: Number(r.paid_amount),
    status: r.status,
    paymentStatus: r.payment_status,
    paymentMethod: r.payment_method,
    notes: r.notes || '',
  }
}

function mapFinancial(f) {
  return {
    id: f.id,
    date: fmtDate(f.entry_date),
    type: f.type,
    category: f.category,
    description: f.description,
    amount: Number(f.amount),
    method: f.method,
    reservationId: f.reservation_id || undefined,
  }
}

function mapEvent(e) {
  return {
    id: e.id,
    title: e.title,
    date: fmtDate(e.event_date),
    time: e.event_time,
    category: e.category,
    spotsTotal: Number(e.spots_total),
    spotsLeft: Number(e.spots_left),
    price: e.price,
    location: e.location,
    description: e.description,
    featured: Boolean(e.featured),
    image: e.image,
  }
}

function mapBlog(b) {
  return {
    id: b.id,
    title: b.title,
    date: fmtDate(b.post_date),
    author: b.author,
    category: b.category,
    readTime: b.read_time,
    excerpt: b.excerpt,
    content: b.content,
    image: b.image,
    videoUrl: b.video_url || undefined,
  }
}

function expandNightRange(checkIn, checkOut) {
  const start = new Date(`${checkIn}T12:00:00Z`)
  const end =
    checkOut && checkOut > checkIn
      ? new Date(`${checkOut}T12:00:00Z`)
      : new Date(start.getTime() + 86400000)
  const dates = []
  for (let d = new Date(start); d < end && dates.length < 45; d.setUTCDate(d.getUTCDate() + 1)) {
    dates.push(d.toISOString().slice(0, 10))
  }
  return dates.length > 0 ? dates : [checkIn]
}

// ============================================================
// PUBLIC ENDPOINTS
// ============================================================

app.get('/api/health', async (_req, res) => {
  try {
    const r = await pool.query('SELECT NOW() AS now')
    res.json({ ok: true, database: 'postgresql', time: r.rows[0].now })
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message })
  }
})

// Public occupancy blocks ONLY (zero guest PII exposed publicly!)
app.get('/api/availability', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT unit_id, check_in, check_out, guests
       FROM toca_reservations
       WHERE status <> 'Cancelada' AND unit_id IS NOT NULL`
    )
    res.json(
      rows.map((r) => ({
        unitId: r.unit_id,
        checkIn: fmtDate(r.check_in),
        checkOut: fmtDate(r.check_out),
        guests: Number(r.guests),
      }))
    )
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/events', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM toca_events ORDER BY event_date ASC, created_at DESC'
    )
    res.json(rows.map(mapEvent))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/blog', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM toca_blog_posts ORDER BY post_date DESC, created_at DESC'
    )
    res.json(rows.map(mapBlog))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Public reservation creation WITH transactional PostgreSQL anti-overbooking lock
app.post('/api/reservations', async (req, res) => {
  const body = req.body || {}
  const guestName = String(body.guestName || '').trim()
  const guestPhone = String(body.guestPhone || '').trim()
  const guestEmail = String(body.guestEmail || '').trim()
  const category = String(body.category || 'Hostel')
  const unitId = body.unitId ? String(body.unitId) : null
  const serviceName = String(body.serviceName || category).trim()
  const checkIn = fmtDate(body.checkIn) || new Date().toISOString().slice(0, 10)
  const checkOut = body.checkOut ? fmtDate(body.checkOut) : null
  const guests = Math.max(1, Number(body.guests) || 1)
  const totalAmount = Math.max(0, Number(body.totalAmount) || 0)
  const paidAmount = Math.max(0, Math.min(totalAmount, Number(body.paidAmount) || 0))
  const status = String(body.status || (paidAmount > 0 ? 'Confirmada' : 'Pendente'))
  const paymentStatus = String(
    body.paymentStatus ||
      (paidAmount >= totalAmount && totalAmount > 0
        ? 'Quitado'
        : paidAmount > 0
          ? 'Sinal 50% Pago'
          : 'Aguardando Sinal')
  )
  const paymentMethod = String(body.paymentMethod || 'Pix')
  const notes = String(body.notes || '')

  if (!guestName) {
    return res.status(400).json({ error: 'Nome do hóspede é obrigatório.' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    // Lock room row and check real occupancy on PostgreSQL
    if (unitId) {
      const unitRes = await client.query(
        'SELECT * FROM toca_accommodations WHERE id = $1 FOR UPDATE',
        [unitId]
      )
      if (unitRes.rowCount === 0) {
        await client.query('ROLLBACK')
        return res.status(400).json({ error: 'Acomodação não encontrada.' })
      }
      const unit = unitRes.rows[0]
      if (guests > unit.max_guests) {
        await client.query('ROLLBACK')
        return res.status(400).json({
          error: `${unit.name} comporta no máximo ${unit.max_guests} pessoa(s).`,
        })
      }

      const existing = await client.query(
        `SELECT check_in, check_out, guests
         FROM toca_reservations
         WHERE unit_id = $1 AND status <> 'Cancelada'`,
        [unitId]
      )

      const requestedNights = expandNightRange(checkIn, checkOut)
      const conflictingDates = []

      for (const dt of requestedNights) {
        let occupied = 0
        for (const r of existing.rows) {
          const rStart = fmtDate(r.check_in)
          const rEnd = fmtDate(r.check_out)
          const overlaps = rEnd && rEnd > rStart ? dt >= rStart && dt < rEnd : dt === rStart
          if (overlaps) occupied += Number(r.guests)
        }
        if (unit.exclusive_unit && occupied > 0) {
          conflictingDates.push(dt)
        } else if (!unit.exclusive_unit && occupied + guests > unit.max_guests) {
          conflictingDates.push(dt)
        }
      }

      if (conflictingDates.length > 0) {
        await client.query('ROLLBACK')
        return res.status(409).json({
          error: `${unit.name} indisponível em: ${conflictingDates.join(', ')}.`,
          conflictingDates,
        })
      }
    }

    const seqRes = await client.query(
      `SELECT COALESCE(MAX(NULLIF(regexp_replace(id, '[^0-9]', '', 'g'), '')::int), 2606) + 1 AS next_num
       FROM toca_reservations`
    )
    const id = `RES-${seqRes.rows[0].next_num}`
    const today = new Date().toISOString().slice(0, 10)

    const inserted = await client.query(
      `INSERT INTO toca_reservations
        (id, created_at, guest_name, guest_phone, guest_email, category, unit_id, service_name, check_in, check_out, guests, total_amount, paid_amount, status, payment_status, payment_method, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       RETURNING *`,
      [
        id,
        today,
        guestName,
        guestPhone || '(54) 99705-5661',
        guestEmail,
        category,
        unitId,
        serviceName,
        checkIn,
        checkOut,
        guests,
        totalAmount,
        paidAmount,
        status,
        paymentStatus,
        paymentMethod,
        notes,
      ]
    )

    if (paidAmount > 0) {
      const finId = `FIN-${Date.now()}`
      await client.query(
        `INSERT INTO toca_financial_entries
          (id, entry_date, type, category, description, amount, method, reservation_id)
         VALUES ($1,$2,'Entrada',$3,$4,$5,$6,$7)`,
        [
          finId,
          today,
          category,
          `Pagamento ${id} — ${guestName} (${serviceName})`,
          paidAmount,
          paymentMethod === 'No Local' ? 'Dinheiro' : paymentMethod,
          id,
        ]
      )
    }

    await client.query('COMMIT')
    res.status(201).json(mapReservation(inserted.rows[0]))
  } catch (err) {
    await client.query('ROLLBACK')
    res.status(500).json({ error: err.message })
  } finally {
    client.release()
  }
})

// ============================================================
// ADMIN AUTH
// ============================================================

app.post('/api/admin/login', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')
  if (!email || !password) {
    return res.status(400).json({ error: 'Informe e-mail e senha.' })
  }
  try {
    const r = await pool.query('SELECT * FROM toca_admins WHERE email = $1', [email])
    if (r.rowCount === 0 || !verifyPassword(password, r.rows[0].password_hash)) {
      return res.status(401).json({ error: 'E-mail ou senha inválidos.' })
    }
    const admin = r.rows[0]
    const token = signSessionToken({ id: admin.id, email: admin.email, name: admin.name })
    res.json({ token, admin: { id: admin.id, email: admin.email, name: admin.name } })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ admin: req.admin })
})

// ============================================================
// PROTECTED ADMIN ENDPOINTS (Banco de Reservas, Financeiro, CMS)
// ============================================================

app.get('/api/admin/reservations', requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM toca_reservations ORDER BY created_at DESC, id DESC'
    )
    res.json(rows.map(mapReservation))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.patch('/api/admin/reservations/:id/status', requireAdmin, async (req, res) => {
  const status = String(req.body?.status || '')
  try {
    const { rows, rowCount } = await pool.query(
      'UPDATE toca_reservations SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    )
    if (rowCount === 0) return res.status(404).json({ error: 'Reserva não encontrada.' })
    res.json(mapReservation(rows[0]))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/reservations/:id/payment', requireAdmin, async (req, res) => {
  const amount = Number(req.body?.amount || 0)
  const method = String(req.body?.method || 'Pix')
  if (amount <= 0) return res.status(400).json({ error: 'Valor inválido.' })

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const found = await client.query(
      'SELECT * FROM toca_reservations WHERE id = $1 FOR UPDATE',
      [req.params.id]
    )
    if (found.rowCount === 0) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Reserva não encontrada.' })
    }
    const r = found.rows[0]
    const total = Number(r.total_amount)
    const newPaid = Math.min(total, Number(r.paid_amount) + amount)
    const newPaymentStatus =
      newPaid >= total ? 'Quitado' : newPaid > 0 ? 'Sinal 50% Pago' : 'Aguardando Sinal'
    const newStatus = r.status === 'Pendente' ? 'Confirmada' : r.status

    const updated = await client.query(
      `UPDATE toca_reservations
       SET paid_amount = $1, payment_status = $2, status = $3
       WHERE id = $4 RETURNING *`,
      [newPaid, newPaymentStatus, newStatus, req.params.id]
    )

    const today = new Date().toISOString().slice(0, 10)
    const finInserted = await client.query(
      `INSERT INTO toca_financial_entries
        (id, entry_date, type, category, description, amount, method, reservation_id)
       VALUES ($1,$2,'Entrada',$3,$4,$5,$6,$7) RETURNING *`,
      [
        `FIN-${Date.now()}`,
        today,
        r.category,
        `Recebimento ${r.id} — ${r.guest_name}`,
        amount,
        method,
        r.id,
      ]
    )

    await client.query('COMMIT')
    res.json({
      reservation: mapReservation(updated.rows[0]),
      financialEntry: mapFinancial(finInserted.rows[0]),
    })
  } catch (err) {
    await client.query('ROLLBACK')
    res.status(500).json({ error: err.message })
  } finally {
    client.release()
  }
})

app.delete('/api/admin/reservations/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM toca_reservations WHERE id = $1', [req.params.id])
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/admin/financial', requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM toca_financial_entries ORDER BY entry_date DESC, created_at DESC'
    )
    res.json(rows.map(mapFinancial))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/financial', requireAdmin, async (req, res) => {
  const b = req.body || {}
  const id = `FIN-${Date.now()}`
  try {
    const { rows } = await pool.query(
      `INSERT INTO toca_financial_entries
        (id, entry_date, type, category, description, amount, method, reservation_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [
        id,
        fmtDate(b.date) || new Date().toISOString().slice(0, 10),
        b.type === 'Saída' ? 'Saída' : 'Entrada',
        String(b.category || 'Outros'),
        String(b.description || ''),
        Number(b.amount) || 0,
        String(b.method || 'Pix'),
        b.reservationId || null,
      ]
    )
    res.status(201).json(mapFinancial(rows[0]))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/financial/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM toca_financial_entries WHERE id = $1', [req.params.id])
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/events', requireAdmin, async (req, res) => {
  const b = req.body || {}
  const id = `evt-${Date.now()}`
  try {
    const { rows } = await pool.query(
      `INSERT INTO toca_events
        (id, title, event_date, event_time, category, spots_total, spots_left, price, location, description, featured, image)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [
        id,
        String(b.title || ''),
        fmtDate(b.date) || new Date().toISOString().slice(0, 10),
        String(b.time || '08:00'),
        String(b.category || 'Expedição'),
        Number(b.spotsTotal) || 12,
        Number(b.spotsLeft) || Number(b.spotsTotal) || 12,
        String(b.price || 'Sob consulta'),
        String(b.location || 'Toca da Onça'),
        String(b.description || ''),
        Boolean(b.featured),
        String(b.image || '/images/hero-canyon.jpg'),
      ]
    )
    res.status(201).json(mapEvent(rows[0]))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/events/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM toca_events WHERE id = $1', [req.params.id])
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/blog', requireAdmin, async (req, res) => {
  const b = req.body || {}
  const id = `blog-${Date.now()}`
  try {
    const { rows } = await pool.query(
      `INSERT INTO toca_blog_posts
        (id, title, post_date, author, category, read_time, excerpt, content, image, video_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [
        id,
        String(b.title || ''),
        fmtDate(b.date) || new Date().toISOString().slice(0, 10),
        String(b.author || 'Lívia — Toca da Onça'),
        String(b.category || 'Diário de Cânion'),
        String(b.readTime || '4 min de leitura'),
        String(b.excerpt || ''),
        String(b.content || ''),
        String(b.image || '/images/trekking.jpg'),
        b.videoUrl ? String(b.videoUrl) : null,
      ]
    )
    res.status(201).json(mapBlog(rows[0]))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/blog/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM toca_blog_posts WHERE id = $1', [req.params.id])
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ============================================================
// SERVE BUILT FRONTEND IN PRODUCTION (single-container deploy!)
// ============================================================

if (fs.existsSync(distDir)) {
  app.use(express.static(distDir))
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next()
    res.sendFile(path.join(distDir, 'index.html'))
  })
}

const PORT = Number(process.env.PORT || 3001)

initDatabase()
  .then(() => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`[toca-api] Servidor rodando em http://0.0.0.0:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('[toca-db] Erro ao conectar no PostgreSQL:', err.message)
    process.exit(1)
  })
