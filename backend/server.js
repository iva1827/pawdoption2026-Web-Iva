require('dotenv').config()
const express = require('express')
const cors = require('cors')
const mysql = require('mysql2')

const app = express()
app.use(cors({ origin: '*' }))
app.use(express.json())

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
})

// 1. KORAK: CRUD za korisnik
app.get('/api/korisnici', (req, res) => {
  db.query('SELECT * FROM korisnik', (err, results) => {
    if (err) return res.status(500).json({ message: 'Greška pri dohvatu', error: err.message })
    res.json(results)
  })
})

app.get('/api/korisnici/:id', (req, res) => {
  db.query('SELECT * FROM korisnik WHERE sifra_korisnika = ?', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Greška pri dohvatu', error: err.message })
    if (results.length === 0) return res.status(404).json({ message: 'Korisnik nije pronađen' })
    res.json(results[0])
  })
})

app.post('/api/korisnici', (req, res) => {
  const { ime, prezime, email, broj_telefona, preferencije, adresa } = req.body
  const sql = `
    INSERT INTO korisnik (ime, prezime, email, broj_telefona, preferencije, adresa)
    VALUES (?, ?, ?, ?, ?, ?)
  `
  db.query(
    sql,
    [ime, prezime, email, broj_telefona || '', preferencije || '', adresa || ''],
    (err, result) => {
      if (err) return res.status(400).json({ message: 'Greška pri unosu', error: err.message })
      res.status(201).json({
        sifra_korisnika: result.insertId,
        ime,
        prezime,
        email,
        broj_telefona,
        preferencije,
        adresa
      })
    }
  )
})

app.put('/api/korisnici/:id', (req, res) => {
  const { ime, prezime, email, broj_telefona, preferencije, adresa } = req.body
  const sql = `
    UPDATE korisnik
    SET ime = ?, prezime = ?, email = ?, broj_telefona = ?, preferencije = ?, adresa = ?
    WHERE sifra_korisnika = ?
  `
  db.query(
    sql,
    [ime, prezime, email, broj_telefona, preferencije, adresa, req.params.id],
    (err, result) => {
      if (err) return res.status(400).json({ message: 'Greška pri izmjeni', error: err.message })
      if (result.affectedRows === 0) return res.status(404).json({ message: 'Korisnik nije pronađen' })
      res.json({ message: 'Korisnik ažuriran' })
    }
  )
})

app.delete('/api/korisnici/:id', (req, res) => {
  db.query('DELETE FROM korisnik WHERE sifra_korisnika = ?', [req.params.id], (err, result) => {
    if (err) return res.status(400).json({ message: 'Greška pri brisanju', error: err.message })
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Korisnik nije pronađen' })
    res.json({ message: 'Korisnik obrisan' })
  })
})

// 2. KORAK: Sva udomljavanja odabranog korisnika + podaci o životinji
app.get('/api/korisnici/:id/udomljavanja', (req, res) => {
  const sql = `
    SELECT
      u.sifra_udomljavanja,
      u.datum_zahtjeva,
      u.naziv_azila,
      u.napomena,
      u.datum_odluke,
      u.status_zahtjeva,
      z.id_zivotinje,
      z.ime AS ime_zivotinje,
      z.vrsta,
      z.status_zivotinje
    FROM udomljavanje u
    JOIN zivotinja z ON u.id_zivotinje = z.id_zivotinje
    WHERE u.sifra_korisnika = ?
    ORDER BY u.sifra_udomljavanja DESC
  `
  db.query(sql, [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: 'Greška pri dohvatu udomljavanja', error: err.message })
    res.json(results)
  })
})

app.listen(3000, () => console.log('API radi na http://localhost:3000'))