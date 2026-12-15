import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { hashPassword, requireAdmin, signSessionToken, verifyPassword } from './auth.mjs'
import { initDatabase, pool } from './db.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '..', 'dist')

const app = express()
app.use(cors())
app.use(express.json({ limit: '12mb' }))

function fmtDate(d) {
  if (!d) return undefined
  if (typeof d === 'string') return d.slice(0, 10)
  return d.toISOString().slice(0, 10)
}

function mapAccommodation(a) {
  return {
    id: a.id,
    name: a.name,
    category: a.category,
    maxGuests: Number(a.max_guests),
    exclusiveUnit: Boolean(a.exclusive_unit),
    pricingMode: a.pricing_mode,
    basePrice: Number(a.base_price),
    baseIncludedGuests: Number(a.base_included_guests),
    extraGuestPrice: Number(a.extra_guest_price),
  }
}

function mapReservationItem(it) {
  return {
    id: it.id,
    reservationId: it.reservation_id,
    description: it.description,
    quantity: Number(it.quantity),
    unitPrice: Number(it.unit_price),
    createdAt: it.created_at ? new Date(it.created_at).toISOString() : undefined,
  }
}

function mapReservation(r, items = []) {
  return {
    id: r.id,
    createdAt: fmtDate(r.created_at),
    guestName: r.guest_name,
    guestPhone: r.guest_phone,
    guestEmail: r.guest_email || '',
    guestDocument: r.guest_document || '',
    category: r.category,
    unitId: r.unit_id || undefined,
    serviceName: r.service_name,
    checkIn: fmtDate(r.check_in),
    checkOut: fmtDate(r.check_out),
    guests: Number(r.guests),
    tentsCount: Number(r.tents_count || 0),
    vehicleInfo: r.vehicle_info || '',
    picnicMatStatus: r.picnic_mat_status || 'Nenhum',
    totalAmount: Number(r.total_amount),
    paidAmount: Number(r.paid_amount),
    status: r.status,
    paymentStatus: r.payment_status,
    paymentMethod: r.payment_method,
    notes: r.notes || '',
    items,
  }
}

function mapDateBlock(b) {
  return {
    id: b.id,
    unitId: b.unit_id,
    startDate: fmtDate(b.start_date),
    endDate: fmtDate(b.end_date),
    reason: b.reason,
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

async function validateUnitAvailabilityTx(
  client,
  unitId,
  checkIn,
  checkOut,
  guests,
  excludeReservationId = null
) {
  const unitRes = await client.query(
    'SELECT * FROM toca_accommodations WHERE id = $1 FOR UPDATE',
    [unitId]
  )
  if (unitRes.rowCount === 0) {
    return { ok: false, status: 400, error: 'Acomodação não encontrada.' }
  }
  const unit = unitRes.rows[0]
  if (guests > unit.max_guests) {
    return {
      ok: false,
      status: 400,
      error: `${unit.name} comporta no máximo ${unit.max_guests} pessoa(s).`,
    }
  }

  const requestedNights = expandNightRange(checkIn, checkOut)

  // 1. Check explicit admin Date Blocks (maintenance / closed events)
  const blocksRes = await client.query(
    'SELECT start_date, end_date, reason FROM toca_date_blocks WHERE unit_id = $1',
    [unitId]
  )
  const blockedDates = []
  let blockReason = ''
  for (const dt of requestedNights) {
    for (const blk of blocksRes.rows) {
      const bStart = fmtDate(blk.start_date)
      const bEnd = fmtDate(blk.end_date)
      if (dt >= bStart && dt <= bEnd) {
        blockedDates.push(dt)
        blockReason = blk.reason || 'Bloqueio interno'
      }
    }
  }
  if (blockedDates.length > 0) {
    return {
      ok: false,
      status: 409,
      error: `${unit.name} bloqueado em ${blockedDates.join(', ')} (${blockReason}).`,
      conflictingDates: blockedDates,
    }
  }

  // 2. Check existing non-cancelled reservations
  const existing = excludeReservationId
    ? await client.query(
        `SELECT check_in, check_out, guests
         FROM toca_reservations
         WHERE unit_id = $1 AND status <> 'Cancelada' AND id <> $2`,
        [unitId, excludeReservationId]
      )
    : await client.query(
        `SELECT check_in, check_out, guests
         FROM toca_reservations
         WHERE unit_id = $1 AND status <> 'Cancelada'`,
        [unitId]
      )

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
    return {
      ok: false,
      status: 409,
      error: `${unit.name} indisponível em: ${conflictingDates.join(', ')}.`,
      conflictingDates,
    }
  }

  return { ok: true, unit }
}

function computePaymentStatus(total, paid) {
  if (paid >= total && total > 0) return 'Quitado'
  if (paid > 0) return 'Sinal 50% Pago'
  return 'Aguardando Sinal'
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

app.get('/api/accommodations', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM toca_accommodations ORDER BY id ASC')
    res.json(rows.map(mapAccommodation))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Public occupancy blocks + admin date blocks (zero guest PII exposed!)
app.get('/api/availability', async (_req, res) => {
  try {
    const [resRows, blkRows] = await Promise.all([
      pool.query(
        `SELECT unit_id, check_in, check_out, guests
         FROM toca_reservations
         WHERE status <> 'Cancelada' AND unit_id IS NOT NULL`
      ),
      pool.query('SELECT id, unit_id, start_date, end_date, reason FROM toca_date_blocks'),
    ])

    const blocks = resRows.rows.map((r) => ({
      unitId: r.unit_id,
      checkIn: fmtDate(r.check_in),
      checkOut: fmtDate(r.check_out),
      guests: Number(r.guests),
      isDateBlock: false,
    }))

    for (const b of blkRows.rows) {
      // Date blocks are inclusive [start_date, end_date]; represent as checkOut = end_date + 1 day for range logic
      const endPlusOne = new Date(`${fmtDate(b.end_date)}T12:00:00Z`)
      endPlusOne.setUTCDate(endPlusOne.getUTCDate() + 1)
      blocks.push({
        unitId: b.unit_id,
        checkIn: fmtDate(b.start_date),
        checkOut: endPlusOne.toISOString().slice(0, 10),
        guests: 999,
        isDateBlock: true,
        reason: b.reason,
      })
    }

    res.json(blocks)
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
  const guestDocument = String(body.guestDocument || '').trim()
  const category = String(body.category || 'Hostel')
  const unitId = body.unitId ? String(body.unitId) : null
  const serviceName = String(body.serviceName || category).trim()
  const checkIn = fmtDate(body.checkIn) || new Date().toISOString().slice(0, 10)
  const checkOut = body.checkOut ? fmtDate(body.checkOut) : null
  const guests = Math.max(1, Number(body.guests) || 1)
  const tentsCount = Math.max(0, Number(body.tentsCount) || 0)
  const vehicleInfo = String(body.vehicleInfo || '').trim()
  const picnicMatStatus = String(
    body.picnicMatStatus ||
      (serviceName.toLowerCase().includes('tapete') ||
      String(body.notes || '').toLowerCase().includes('tapete')
        ? 'Reservado'
        : 'Nenhum')
  )
  const totalAmount = Math.max(0, Number(body.totalAmount) || 0)
  const paidAmount = Math.max(0, Math.min(totalAmount, Number(body.paidAmount) || 0))
  const status = String(body.status || (paidAmount > 0 ? 'Confirmada' : 'Pendente'))
  const paymentStatus = String(body.paymentStatus || computePaymentStatus(totalAmount, paidAmount))
  const paymentMethod = String(body.paymentMethod || 'Pix')
  const notes = String(body.notes || '')

  if (!guestName) {
    return res.status(400).json({ error: 'Nome do hóspede é obrigatório.' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    if (unitId) {
      const check = await validateUnitAvailabilityTx(client, unitId, checkIn, checkOut, guests)
      if (!check.ok) {
        await client.query('ROLLBACK')
        return res
          .status(check.status)
          .json({ error: check.error, conflictingDates: check.conflictingDates })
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
        (id, created_at, guest_name, guest_phone, guest_email, guest_document, category, unit_id, service_name, check_in, check_out, guests, tents_count, vehicle_info, picnic_mat_status, total_amount, paid_amount, status, payment_status, payment_method, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
       RETURNING *`,
      [
        id,
        today,
        guestName,
        guestPhone || '(54) 99705-5661',
        guestEmail,
        guestDocument,
        category,
        unitId,
        serviceName,
        checkIn,
        checkOut,
        guests,
        tentsCount,
        vehicleInfo,
        picnicMatStatus,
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
    res.status(201).json(mapReservation(inserted.rows[0], []))
  } catch (err) {
    await client.query('ROLLBACK')
    res.status(500).json({ error: err.message })
  } finally {
    client.release()
  }
})

// ============================================================
// ADMIN AUTH & TEAM MANAGEMENT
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

app.get('/api/admin/users', requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, email, name, created_at FROM toca_admins ORDER BY id ASC'
    )
    res.json(rows)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/users', requireAdmin, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const name = String(req.body?.name || '').trim()
  const password = String(req.body?.password || '')
  if (!email || !name || password.length < 6) {
    return res
      .status(400)
      .json({ error: 'Preencha nome, e-mail e uma senha com pelo menos 6 caracteres.' })
  }
  try {
    const { rows } = await pool.query(
      'INSERT INTO toca_admins (email, name, password_hash) VALUES ($1,$2,$3) RETURNING id, email, name, created_at',
      [email, name, hashPassword(password)]
    )
    res.status(201).json(rows[0])
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Este e-mail já está cadastrado na equipe.' })
    }
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/users/:id', requireAdmin, async (req, res) => {
  const targetId = Number(req.params.id)
  if (targetId === req.admin.id) {
    return res.status(400).json({ error: 'Você não pode excluir o usuário logado no momento.' })
  }
  try {
    await pool.query('DELETE FROM toca_admins WHERE id = $1', [targetId])
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/change-password', requireAdmin, async (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '')
  const newPassword = String(req.body?.newPassword || '')
  if (newPassword.length < 6) {
    return res.status(400).json({ error: 'A nova senha deve ter pelo menos 6 caracteres.' })
  }
  try {
    const found = await pool.query('SELECT * FROM toca_admins WHERE id = $1', [req.admin.id])
    if (found.rowCount === 0 || !verifyPassword(currentPassword, found.rows[0].password_hash)) {
      return res.status(401).json({ error: 'Senha atual incorreta.' })
    }
    await pool.query('UPDATE toca_admins SET password_hash = $1 WHERE id = $2', [
      hashPassword(newPassword),
      req.admin.id,
    ])
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ============================================================
// PROTECTED ADMIN — RESERVATIONS + COMANDA (PEGUE E PAGUE)
// ============================================================

app.get('/api/admin/reservations', requireAdmin, async (_req, res) => {
  try {
    const [resQ, itemsQ] = await Promise.all([
      pool.query('SELECT * FROM toca_reservations ORDER BY check_in ASC, created_at DESC, id DESC'),
      pool.query('SELECT * FROM toca_reservation_items ORDER BY created_at ASC'),
    ])

    const byRes = new Map()
    for (const row of itemsQ.rows) {
      const mapped = mapReservationItem(row)
      if (!byRes.has(mapped.reservationId)) byRes.set(mapped.reservationId, [])
      byRes.get(mapped.reservationId).push(mapped)
    }

    res.json(resQ.rows.map((r) => mapReservation(r, byRes.get(r.id) || [])))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.put('/api/admin/reservations/:id', requireAdmin, async (req, res) => {
  const id = req.params.id
  const b = req.body || {}
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const existingRes = await client.query(
      'SELECT * FROM toca_reservations WHERE id = $1 FOR UPDATE',
      [id]
    )
    if (existingRes.rowCount === 0) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Reserva não encontrada.' })
    }
    const prev = existingRes.rows[0]

    const guestName = b.guestName !== undefined ? String(b.guestName).trim() : prev.guest_name
    const guestPhone = b.guestPhone !== undefined ? String(b.guestPhone).trim() : prev.guest_phone
    const guestEmail = b.guestEmail !== undefined ? String(b.guestEmail).trim() : prev.guest_email
    const guestDocument =
      b.guestDocument !== undefined ? String(b.guestDocument).trim() : prev.guest_document
    const category = b.category !== undefined ? String(b.category) : prev.category
    const unitId = b.unitId !== undefined ? b.unitId || null : prev.unit_id
    const serviceName =
      b.serviceName !== undefined ? String(b.serviceName).trim() : prev.service_name
    const checkIn = b.checkIn !== undefined ? fmtDate(b.checkIn) : fmtDate(prev.check_in)
    const checkOut = b.checkOut !== undefined ? fmtDate(b.checkOut) || null : fmtDate(prev.check_out)
    const guests = b.guests !== undefined ? Math.max(1, Number(b.guests)) : Number(prev.guests)
    const tentsCount =
      b.tentsCount !== undefined ? Math.max(0, Number(b.tentsCount)) : Number(prev.tents_count)
    const vehicleInfo =
      b.vehicleInfo !== undefined ? String(b.vehicleInfo).trim() : prev.vehicle_info
    const picnicMatStatus =
      b.picnicMatStatus !== undefined ? String(b.picnicMatStatus) : prev.picnic_mat_status
    const totalAmount =
      b.totalAmount !== undefined ? Math.max(0, Number(b.totalAmount)) : Number(prev.total_amount)
    const status = b.status !== undefined ? String(b.status) : prev.status
    const paymentMethod =
      b.paymentMethod !== undefined ? String(b.paymentMethod) : prev.payment_method
    const notes = b.notes !== undefined ? String(b.notes) : prev.notes
    const paidAmount = Number(prev.paid_amount)
    const paymentStatus = computePaymentStatus(totalAmount, paidAmount)

    if (unitId && status !== 'Cancelada') {
      const check = await validateUnitAvailabilityTx(client, unitId, checkIn, checkOut, guests, id)
      if (!check.ok) {
        await client.query('ROLLBACK')
        return res
          .status(check.status)
          .json({ error: check.error, conflictingDates: check.conflictingDates })
      }
    }

    const updated = await client.query(
      `UPDATE toca_reservations
       SET guest_name=$1, guest_phone=$2, guest_email=$3, guest_document=$4,
           category=$5, unit_id=$6, service_name=$7, check_in=$8, check_out=$9,
           guests=$10, tents_count=$11, vehicle_info=$12, picnic_mat_status=$13,
           total_amount=$14, status=$15, payment_status=$16, payment_method=$17, notes=$18
       WHERE id=$19 RETURNING *`,
      [
        guestName,
        guestPhone,
        guestEmail,
        guestDocument,
        category,
        unitId,
        serviceName,
        checkIn,
        checkOut,
        guests,
        tentsCount,
        vehicleInfo,
        picnicMatStatus,
        totalAmount,
        status,
        paymentStatus,
        paymentMethod,
        notes,
        id,
      ]
    )

    const itemsQ = await client.query(
      'SELECT * FROM toca_reservation_items WHERE reservation_id = $1 ORDER BY created_at ASC',
      [id]
    )

    await client.query('COMMIT')
    res.json(mapReservation(updated.rows[0], itemsQ.rows.map(mapReservationItem)))
  } catch (err) {
    await client.query('ROLLBACK')
    res.status(500).json({ error: err.message })
  } finally {
    client.release()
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
    const itemsQ = await pool.query(
      'SELECT * FROM toca_reservation_items WHERE reservation_id = $1 ORDER BY created_at ASC',
      [req.params.id]
    )
    res.json(mapReservation(rows[0], itemsQ.rows.map(mapReservationItem)))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// Comanda / Pegue e Pague consumption items
app.post('/api/admin/reservations/:id/items', requireAdmin, async (req, res) => {
  const resId = req.params.id
  const description = String(req.body?.description || '').trim()
  const quantity = Math.max(1, Number(req.body?.quantity) || 1)
  const unitPrice = Math.max(0, Number(req.body?.unitPrice) || 0)
  if (!description || unitPrice <= 0) {
    return res.status(400).json({ error: 'Informe descrição e valor do item.' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const found = await client.query(
      'SELECT * FROM toca_reservations WHERE id = $1 FOR UPDATE',
      [resId]
    )
    if (found.rowCount === 0) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Reserva não encontrada.' })
    }
    const r = found.rows[0]
    const itemId = `ITM-${Date.now()}`
    await client.query(
      `INSERT INTO toca_reservation_items (id, reservation_id, description, quantity, unit_price)
       VALUES ($1,$2,$3,$4,$5)`,
      [itemId, resId, description, quantity, unitPrice]
    )

    const delta = quantity * unitPrice
    const newTotal = Number(r.total_amount) + delta
    const newPayStatus = computePaymentStatus(newTotal, Number(r.paid_amount))

    const updated = await client.query(
      'UPDATE toca_reservations SET total_amount = $1, payment_status = $2 WHERE id = $3 RETURNING *',
      [newTotal, newPayStatus, resId]
    )
    const itemsQ = await client.query(
      'SELECT * FROM toca_reservation_items WHERE reservation_id = $1 ORDER BY created_at ASC',
      [resId]
    )
    await client.query('COMMIT')
    res.status(201).json(mapReservation(updated.rows[0], itemsQ.rows.map(mapReservationItem)))
  } catch (err) {
    await client.query('ROLLBACK')
    res.status(500).json({ error: err.message })
  } finally {
    client.release()
  }
})

app.delete('/api/admin/reservations/:id/items/:itemId', requireAdmin, async (req, res) => {
  const { id: resId, itemId } = req.params
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const foundRes = await client.query(
      'SELECT * FROM toca_reservations WHERE id = $1 FOR UPDATE',
      [resId]
    )
    const foundItem = await client.query(
      'SELECT * FROM toca_reservation_items WHERE id = $1 AND reservation_id = $2',
      [itemId, resId]
    )
    if (foundRes.rowCount === 0 || foundItem.rowCount === 0) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Item não encontrado.' })
    }
    const r = foundRes.rows[0]
    const it = foundItem.rows[0]
    const delta = Number(it.quantity) * Number(it.unit_price)
    await client.query('DELETE FROM toca_reservation_items WHERE id = $1', [itemId])

    const newTotal = Math.max(0, Number(r.total_amount) - delta)
    const newPayStatus = computePaymentStatus(newTotal, Number(r.paid_amount))
    const updated = await client.query(
      'UPDATE toca_reservations SET total_amount = $1, payment_status = $2 WHERE id = $3 RETURNING *',
      [newTotal, newPayStatus, resId]
    )
    const itemsQ = await client.query(
      'SELECT * FROM toca_reservation_items WHERE reservation_id = $1 ORDER BY created_at ASC',
      [resId]
    )
    await client.query('COMMIT')
    res.json(mapReservation(updated.rows[0], itemsQ.rows.map(mapReservationItem)))
  } catch (err) {
    await client.query('ROLLBACK')
    res.status(500).json({ error: err.message })
  } finally {
    client.release()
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
    const newPaymentStatus = computePaymentStatus(total, newPaid)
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
    const itemsQ = await client.query(
      'SELECT * FROM toca_reservation_items WHERE reservation_id = $1 ORDER BY created_at ASC',
      [req.params.id]
    )

    await client.query('COMMIT')
    res.json({
      reservation: mapReservation(updated.rows[0], itemsQ.rows.map(mapReservationItem)),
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

// ============================================================
// PROTECTED ADMIN — ACCOMMODATIONS / TARIFFS & DATE BLOCKS
// ============================================================

app.patch('/api/admin/accommodations/:id', requireAdmin, async (req, res) => {
  const b = req.body || {}
  try {
    const found = await pool.query('SELECT * FROM toca_accommodations WHERE id = $1', [
      req.params.id,
    ])
    if (found.rowCount === 0) return res.status(404).json({ error: 'Acomodação não encontrada.' })
    const prev = found.rows[0]

    const maxGuests =
      b.maxGuests !== undefined ? Math.max(1, Number(b.maxGuests)) : Number(prev.max_guests)
    const basePrice =
      b.basePrice !== undefined ? Math.max(0, Number(b.basePrice)) : Number(prev.base_price)
    const baseIncludedGuests =
      b.baseIncludedGuests !== undefined
        ? Math.max(1, Number(b.baseIncludedGuests))
        : Number(prev.base_included_guests)
    const extraGuestPrice =
      b.extraGuestPrice !== undefined
        ? Math.max(0, Number(b.extraGuestPrice))
        : Number(prev.extra_guest_price)

    const { rows } = await pool.query(
      `UPDATE toca_accommodations
       SET max_guests=$1, base_price=$2, base_included_guests=$3, extra_guest_price=$4
       WHERE id=$5 RETURNING *`,
      [maxGuests, basePrice, baseIncludedGuests, extraGuestPrice, req.params.id]
    )
    res.json(mapAccommodation(rows[0]))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.get('/api/admin/date-blocks', requireAdmin, async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM toca_date_blocks ORDER BY start_date ASC')
    res.json(rows.map(mapDateBlock))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/admin/date-blocks', requireAdmin, async (req, res) => {
  const b = req.body || {}
  const unitId = String(b.unitId || '')
  const startDate = fmtDate(b.startDate)
  const endDate = fmtDate(b.endDate) || startDate
  const reason = String(b.reason || 'Manutenção / Bloqueio interno').trim()
  if (!unitId || !startDate) {
    return res.status(400).json({ error: 'Informe a acomodação e a data inicial.' })
  }
  try {
    const id = `BLK-${Date.now()}`
    const { rows } = await pool.query(
      `INSERT INTO toca_date_blocks (id, unit_id, start_date, end_date, reason)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [id, unitId, startDate, endDate >= startDate ? endDate : startDate, reason]
    )
    res.status(201).json(mapDateBlock(rows[0]))
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.delete('/api/admin/date-blocks/:id', requireAdmin, async (req, res) => {
  try {
    await pool.query('DELETE FROM toca_date_blocks WHERE id = $1', [req.params.id])
    res.json({ ok: true })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// ============================================================
// PROTECTED ADMIN — FINANCIAL, EVENTS & BLOG (FULL CRUD)
// ============================================================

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

app.put('/api/admin/events/:id', requireAdmin, async (req, res) => {
  const b = req.body || {}
  try {
    const { rows, rowCount } = await pool.query(
      `UPDATE toca_events
       SET title=$1, event_date=$2, event_time=$3, category=$4, spots_total=$5, spots_left=$6,
           price=$7, location=$8, description=$9, featured=$10, image=$11
       WHERE id=$12 RETURNING *`,
      [
        String(b.title || ''),
        fmtDate(b.date) || new Date().toISOString().slice(0, 10),
        String(b.time || '08:00'),
        String(b.category || 'Expedição'),
        Number(b.spotsTotal) || 12,
        Number(b.spotsLeft ?? b.spotsTotal) || 12,
        String(b.price || 'Sob consulta'),
        String(b.location || 'Toca da Onça'),
        String(b.description || ''),
        Boolean(b.featured),
        String(b.image || '/images/hero-canyon.jpg'),
        req.params.id,
      ]
    )
    if (rowCount === 0) return res.status(404).json({ error: 'Evento não encontrado.' })
    res.json(mapEvent(rows[0]))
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

app.put('/api/admin/blog/:id', requireAdmin, async (req, res) => {
  const b = req.body || {}
  try {
    const { rows, rowCount } = await pool.query(
      `UPDATE toca_blog_posts
       SET title=$1, author=$2, category=$3, read_time=$4, excerpt=$5, content=$6, image=$7, video_url=$8
       WHERE id=$9 RETURNING *`,
      [
        String(b.title || ''),
        String(b.author || 'Lívia — Toca da Onça'),
        String(b.category || 'Diário de Cânion'),
        String(b.readTime || '4 min de leitura'),
        String(b.excerpt || ''),
        String(b.content || ''),
        String(b.image || '/images/trekking.jpg'),
        b.videoUrl ? String(b.videoUrl) : null,
        req.params.id,
      ]
    )
    if (rowCount === 0) return res.status(404).json({ error: 'Post não encontrado.' })
    res.json(mapBlog(rows[0]))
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
// SEO: SITEMAP.XML + SERVER-INJECTED META TAGS + STATIC CACHE
// ============================================================

const SITE_URL = (process.env.SITE_URL || 'https://tocadaonca.com.br').replace(/\/+$/, '')

const SEO_ROUTES = [
  {
    path: '/',
    priority: '1.0',
    changefreq: 'weekly',
    title: 'Toca da Onça — Abrigo de Montanha, Hostel, Camping & Cânions | São José dos Ausentes',
    description:
      'Abrigo de Montanha em São José dos Ausentes (RS) a 1.280m: Hostel, Chalé até 5 pessoas, Camping, Wild Camping, Day Use, Trilhas, Travessias nos Cânions, Mountain Bakery e Mel da Borda dos Cânions.',
    ogImage: `${SITE_URL}/images/hero-canyon.jpg`,
  },
  {
    path: '/hospedagens',
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Hospedagens & Abrigo de Montanha — Hostel, Chalé, Camping e Day Use | Toca da Onça',
    description:
      'Quarto Leão-Baio, Ninho da Gralha-Azul, Refúgio da Curucaca, Quarto Lobo-Guará, Chalé para até 5 pessoas, Camping Estruturado, Wild Camping e Day Use em São José dos Ausentes.',
    ogImage: `${SITE_URL}/images/abrigo-montanha.jpg`,
  },
  {
    path: '/atividades',
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Trilhas, Travessias nos Cânions, 4x4, Cavalgada, Rapel e Escalada | Toca da Onça',
    description:
      'Trilhas Cabeça do Índio, Realengo e Pontão, Travessias 3 Reinos, Rocinha e Ultra Trekking Ausentes, 4x4, Cavalgada, Rapel com fotos e Croquiteca de Escalada.',
    ogImage: `${SITE_URL}/images/trekking.jpg`,
  },
  {
    path: '/cardapio',
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Monte sua Cesta de Café no Cânion & Cardápio Pegue e Pague | Toca da Onça',
    description:
      'Monte sua Cesta de Café (8, 10 ou 15 itens) com vinhos, espumantes e empréstimo gratuito de tapete para piquenique no cânion + Cardápio Pegue e Pague.',
    ogImage: `${SITE_URL}/images/cesta-piquenique.jpg`,
  },
  {
    path: '/mountain-bakery',
    priority: '0.9',
    changefreq: 'weekly',
    title: 'Mountain Bakery — Catálogo Artesanal, Mesas Gastronômicas & Eventos Corporativos',
    description:
      'Padaria artesanal de montanha em São José dos Ausentes: pães de fermentação natural (Tradicional, Multigrãos e Chia), focaccias, pizzas, bolos, Mesas Gastronômicas e Eventos Corporativos.',
    ogImage: `${SITE_URL}/images/mountain-bakery.jpg`,
  },
  {
    path: '/mel-da-borda-dos-canions',
    priority: '0.9',
    changefreq: 'monthly',
    title: 'Mel da Borda dos Cânions — Mel de Melato de Bracatinga & Apicultura de Altitude',
    description:
      'Mel 100% puro e cru colhido a 1.280m nos Campos de Cima da Serra: Mel de Melato de Bracatinga, Florada Silvestre dos Cânions, mel em favo e kits presente.',
    ogImage: `${SITE_URL}/images/mel-canions.jpg`,
  },
  {
    path: '/loja',
    priority: '0.8',
    changefreq: 'weekly',
    title: 'Loja da TOCA — Vestuário de Montanha, Mountain Bakery & Mel dos Cânions',
    description:
      'Camisetas, gorros, canecas esmaltadas de expedição, pães artesanais da Mountain Bakery e potes do Mel da Borda dos Cânions.',
    ogImage: `${SITE_URL}/images/hospedagens.jpg`,
  },
  {
    path: '/eventos',
    priority: '0.8',
    changefreq: 'daily',
    title: 'Eventos & Programação nos Cânions — Expedições, Escalada e Luais | Toca da Onça',
    description:
      'Confira a programação oficial da Toca da Onça em São José dos Ausentes: expedições ao amanhecer, encontros de escalada, workshops de panificação e celebrações na montanha.',
    ogImage: `${SITE_URL}/images/hero-canyon.jpg`,
  },
  {
    path: '/blog',
    priority: '0.8',
    changefreq: 'weekly',
    title: 'Blog & Canal no YouTube — Diário de Cânions, Fotos e Vlogs | Toca da Onça',
    description:
      'Guias climáticos de São José dos Ausentes, diários de travessias, vlogs em vídeo, receitas de montanha e histórias da apicultura de altitude.',
    ogImage: `${SITE_URL}/images/trekking.jpg`,
  },
  {
    path: '/contato',
    priority: '0.8',
    changefreq: 'monthly',
    title: 'Sobre Nós, Localização, Transfers e Contato — São José dos Ausentes | Toca da Onça',
    description:
      'Como chegar à Toca da Onça (Estrada Fazenda Boa Vista, 1250 — São José dos Ausentes, RS), transfers 4x4 de aeroportos, mapa GPS e WhatsApp direto.',
    ogImage: `${SITE_URL}/images/overland-4x4.jpg`,
  },
  {
    path: '/gestao',
    noindex: true,
    title: 'Gestão & Banco de Reservas | Toca da Onça',
    description: 'Painel administrativo restrito da Toca da Onça.',
    ogImage: `${SITE_URL}/images/abrigo-montanha.jpg`,
  },
]

function escapeHtmlAttr(str) {
  return String(str).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
  next()
})

app.get('/sitemap.xml', (_req, res) => {
  const today = new Date().toISOString().slice(0, 10)
  const urls = SEO_ROUTES.filter((r) => !r.noindex)
    .map(
      (r) => `  <url>
    <loc>${SITE_URL}${r.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    )
    .join('\n')

  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>`)
})

if (fs.existsSync(distDir)) {
  const baseIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8')

  app.use(
    '/assets',
    express.static(path.join(distDir, 'assets'), { maxAge: '1y', immutable: true })
  )
  app.use(
    '/images',
    express.static(path.join(distDir, 'images'), { maxAge: '7d' })
  )
  app.use(express.static(distDir, { maxAge: '1h', index: false }))

  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next()
    const cleanPath = req.path.replace(/\/+$/, '') || '/'
    const meta = SEO_ROUTES.find((r) => r.path === cleanPath) || SEO_ROUTES[0]
    const canonical = `${SITE_URL}${meta.path}`

    const html = baseIndexHtml
      .replace(/<title>.*?<\/title>/, `<title>${escapeHtmlAttr(meta.title)}</title>`)
      .replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/s,
        `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`
      )
      .replace(
        /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/,
        `<meta name="robots" content="${meta.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'}" />`
      )
      .replace(
        /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/,
        `<link rel="canonical" href="${canonical}" />`
      )
      .replace(
        /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:url" content="${canonical}" />`
      )
      .replace(
        /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`
      )
      .replace(
        /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/s,
        `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`
      )
      .replace(
        /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/,
        `<meta property="og:image" content="${escapeHtmlAttr(meta.ogImage)}" />`
      )
      .replace(
        /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/,
        `<meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/s,
        `<meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />`
      )
      .replace(
        /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/,
        `<meta name="twitter:image" content="${escapeHtmlAttr(meta.ogImage)}" />`
      )

    res.type('text/html').send(html)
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
