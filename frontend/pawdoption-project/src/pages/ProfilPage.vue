<template>
  <q-page class="q-pa-md" style="max-width: 900px">
    <h1 class="text-h5">Profil korisnika</h1>

    <div v-if="sifraKorisnika" class="q-gutter-md q-mt-sm">
      <q-card flat bordered class="q-pa-md">
        <q-form @submit.prevent="spremiIzmjene" class="q-gutter-md">
          <q-input v-model="forma.ime" label="Ime" outlined />
          <q-input v-model="forma.prezime" label="Prezime" outlined />
          <q-input v-model="forma.email" label="Email" outlined />
          <q-input v-model="forma.broj_telefona" label="Broj telefona" outlined />
          <q-input v-model="forma.preferencije" label="Preferencije" outlined />
          <q-input v-model="forma.adresa" label="Adresa" outlined />

          <div class="row q-gutter-sm">
            <q-btn label="Spremi promjene" type="submit" color="primary" />
            <q-btn label="Obriši korisnika" color="negative" flat @click="obrisiKorisnika" />
            <q-btn label="Odjava" color="grey" flat @click="odjava" />
          </div>
        </q-form>
      </q-card>

      <q-card flat bordered class="q-pa-md">
        <div class="text-h6 q-mb-sm">Moja udomljavanja</div>
        <q-table
          flat bordered
          :rows="udomljavanja"
          :columns="columns"
          row-key="sifra_udomljavanja"
          :wrap-cells="true"
        />
      </q-card>
    </div>

    <q-banner v-else class="q-mt-sm bg-grey-2">
      Niste prijavljeni. Odi na Login ili Registraciju.
    </q-banner>

    <q-banner v-if="poruka" class="q-mt-md bg-grey-2">
      {{ poruka }}
    </q-banner>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'

const router = useRouter()
const sifraKorisnika = ref(localStorage.getItem('sifraKorisnika') || '')
const poruka = ref('')
const udomljavanja = ref([])

const forma = ref({
  ime: '',
  prezime: '',
  email: '',
  broj_telefona: '',
  preferencije: '',
  adresa: ''
})

const columns = [
  { name: 'sifra_udomljavanja', label: 'Šifra', field: 'sifra_udomljavanja' },
  { name: 'ime_zivotinje', label: 'Životinja', field: 'ime_zivotinje', sortable: true },
  { name: 'vrsta', label: 'Vrsta', field: 'vrsta' },
  { name: 'naziv_azila', label: 'Azil', field: 'naziv_azila' },
  { name: 'datum_zahtjeva', label: 'Datum zahtjeva', field: 'datum_zahtjeva' },
  { name: 'status_zahtjeva', label: 'Status', field: 'status_zahtjeva', sortable: true },
  { name: 'napomena', label: 'Napomena', field: 'napomena' }
]

async function ucitajSve () {
  if (!sifraKorisnika.value) return
  try {
    const [korRes, udomRes] = await Promise.all([
      axios.get(`http://localhost:3000/api/korisnici/${sifraKorisnika.value}`),
      axios.get(`http://localhost:3000/api/korisnici/${sifraKorisnika.value}/udomljavanja`)
    ])
    forma.value = {
      ime: korRes.data.ime || '',
      prezime: korRes.data.prezime || '',
      email: korRes.data.email || '',
      broj_telefona: korRes.data.broj_telefona || '',
      preferencije: korRes.data.preferencije || '',
      adresa: korRes.data.adresa || ''
    }
    udomljavanja.value = udomRes.data
  } catch (err) {
    poruka.value = 'Greška pri učitavanju profila ili udomljavanja.'
  }
}

async function spremiIzmjene () {
  try {
    await axios.put(`http://localhost:3000/api/korisnici/${sifraKorisnika.value}`, forma.value)
    poruka.value = 'Podaci korisnika su ažurirani.'
  } catch (err) {
    poruka.value = 'Greška pri ažuriranju.'
  }
}

async function obrisiKorisnika () {
  try {
    await axios.delete(`http://localhost:3000/api/korisnici/${sifraKorisnika.value}`)
    odjava()
  } catch (err) {
    poruka.value = 'Greška pri brisanju (moguće da postoje vezana udomljavanja).'
  }
}

function odjava () {
  localStorage.removeItem('sifraKorisnika')
  sifraKorisnika.value = ''
  udomljavanja.value = []
  router.push('/login')
}

onMounted(ucitajSve)
</script>