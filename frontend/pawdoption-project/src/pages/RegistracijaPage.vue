<template>
  <q-page class="q-pa-md" style="max-width: 520px">
    <h1 class="text-h5">Registracija</h1>

    <q-form @submit.prevent="registriraj" class="q-gutter-md q-mt-sm">
      <q-input v-model="ime" label="Ime" outlined required />
      <q-input v-model="prezime" label="Prezime" outlined required />
      <q-input v-model="email" label="Email" type="email" outlined required />
      <q-input v-model="broj_telefona" label="Broj telefona" outlined />
      <q-input v-model="preferencije" label="Preferencije (npr. Pas, Mačka)" outlined />
      <q-input v-model="adresa" label="Adresa" outlined />

      <div class="row q-gutter-sm">
        <q-btn label="Spremi korisnika" type="submit" color="primary" />
        <q-btn label="Reset" type="reset" flat color="grey" @click="resetForme" />
      </div>
    </q-form>

    <q-banner v-if="poruka" class="q-mt-md bg-grey-2">
      {{ poruka }}
    </q-banner>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'

const ime = ref('')
const prezime = ref('')
const email = ref('')
const broj_telefona = ref('')
const preferencije = ref('')
const adresa = ref('')
const poruka = ref('')

async function registriraj () {
  try {
    const res = await axios.post('http://localhost:3000/api/korisnici', {
      ime: ime.value,
      prezime: prezime.value,
      email: email.value,
      broj_telefona: broj_telefona.value,
      preferencije: preferencije.value,
      adresa: adresa.value
    })
    localStorage.setItem('sifraKorisnika', res.data.sifra_korisnika)
    poruka.value = `Korisnik spremljen (šifra: ${res.data.sifra_korisnika}).`
    resetForme()
  } catch (err) {
    poruka.value = err.response?.data?.message || 'Greška pri spremanju.'
  }
}

function resetForme () {
  ime.value = ''
  prezime.value = ''
  email.value = ''
  broj_telefona.value = ''
  preferencije.value = ''
  adresa.value = ''
}
</script>