import { pool } from '../config/db';

export const generateTicketNumber = () => {
  const year = new Date().getFullYear();
  const randomNum = Math.floor(10000 + Math.random() * 90000);
  return `MNT-${year}-${randomNum}`;
};

export async function fetchLetterTemplates() {
  const result = await pool.query('SELECT * FROM letter_templates ORDER BY title ASC');
  return result.rows;
}

export async function createLetterRequest(data: any) {
  const { applicant_nik, applicant_name, applicant_phone, applicant_address, letter_type_code, attachment_urls } = data;

  if (!applicant_nik || !applicant_name || !applicant_phone || !applicant_address || !letter_type_code) {
    throw {
      status: 400,
      message: 'NIK, Nama Pemohon, No WhatsApp/HP, Alamat, dan Jenis Surat wajib diisi.',
    };
  }

  if (applicant_nik.length !== 16 || !/^\d+$/.test(applicant_nik)) {
    throw {
      status: 400,
      message: 'NIK harus berupa 16 digit angka.',
    };
  }

  const admin_notes = 'Pengajuan surat baru. Menunggu proses verifikasi berkas oleh perangkat desa.';
  const attachments = attachment_urls || [];

  for (let attempt = 0; attempt < 3; attempt++) {
    const ticket_number = generateTicketNumber();
    try {
      const result = await pool.query(
        `INSERT INTO letter_requests 
         (ticket_number, applicant_nik, applicant_name, applicant_phone, applicant_address, letter_type_code, attachment_urls, status, admin_notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
        [ticket_number, applicant_nik, applicant_name, applicant_phone, applicant_address, letter_type_code, attachments, 'PENDING', admin_notes]
      );

      const row = result.rows[0];
      return {
        ticket_number: row.ticket_number,
        status: row.status,
        applicant_name: row.applicant_name,
        letter_type_code: row.letter_type_code,
        created_at: row.created_at,
      };
    } catch (err: any) {
      if (err?.code === '23505' && attempt < 2) {
        continue;
      }
      throw err;
    }
  }

  throw { status: 500, message: 'Gagal menghasilkan nomor tiket unik. Silakan coba kembali.' };
}

export async function trackLetterByTicket(ticketNumber: string) {
  const cleanTicket = ticketNumber.trim().toUpperCase();
  const result = await pool.query(
    `SELECT r.*, t.title as letter_type_name
     FROM letter_requests r
     LEFT JOIN letter_templates t ON r.letter_type_code = t.code
     WHERE r.ticket_number = $1`,
    [cleanTicket]
  );

  if (result.rows.length === 0) {
    throw {
      status: 404,
      message: 'Nomor Tiket Resi tidak ditemukan. Pastikan Anda memasukkan kode dengan benar (contoh: MNT-2026-08001).',
    };
  }

  return result.rows[0];
}

export async function fetchAdminLetterRequests(status?: string, search?: string) {
  let sql = `
    SELECT r.*, t.title as letter_type_name
    FROM letter_requests r
    LEFT JOIN letter_templates t ON r.letter_type_code = t.code
    WHERE 1=1
  `;
  const params: any[] = [];

  if (status && status !== 'ALL') {
    params.push(status.toUpperCase());
    sql += ` AND r.status = $${params.length}`;
  }

  if (search) {
    params.push(`%${search}%`);
    sql += ` AND (r.applicant_name ILIKE $${params.length} OR r.applicant_nik ILIKE $${params.length} OR r.ticket_number ILIKE $${params.length})`;
  }

  sql += ' ORDER BY r.created_at DESC';

  const result = await pool.query(sql, params);
  return result.rows;
}

export async function fetchAdminLetterRequestById(id: string) {
  const result = await pool.query(
    `SELECT r.*, t.title as letter_type_name
     FROM letter_requests r
     LEFT JOIN letter_templates t ON r.letter_type_code = t.code
     WHERE r.id::text = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    throw { status: 404, message: 'Data permohonan surat tidak ditemukan.' };
  }

  return result.rows[0];
}

export async function updateLetterRequestStatus(id: string, status: string, adminNotes?: string) {
  const validStatuses = ['PENDING', 'PROCESSED', 'COMPLETED', 'REJECTED'];
  if (!validStatuses.includes(status)) {
    throw { status: 400, message: 'Status tidak valid.' };
  }

  const normalizedNotes = adminNotes !== undefined ? adminNotes : null;

  const result = await pool.query(
    `UPDATE letter_requests 
     SET status = $1, admin_notes = COALESCE($2, admin_notes), updated_at = CURRENT_TIMESTAMP 
     WHERE id::text = $3 RETURNING *`,
    [status, normalizedNotes, id]
  );

  if (result.rows.length === 0) {
    throw { status: 404, message: 'Data permohonan surat tidak ditemukan.' };
  }

  return result.rows[0];
}

export async function deleteLetterRequest(id: string) {
  const result = await pool.query('DELETE FROM letter_requests WHERE id::text = $1', [id]);
  if (result.rowCount === 0) {
    throw { status: 404, message: 'Data permohonan surat tidak ditemukan.' };
  }
}
