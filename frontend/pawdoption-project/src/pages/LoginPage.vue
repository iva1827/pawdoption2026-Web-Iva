<template>
  <q-page class="q-pa-md" style="max-width: 450px">
    <h1 class="text-h5">Login</h1>

    <q-form @submit.prevent="prijava" class="q-gutter-md q-mt-sm">
      <q-input v-model="email" label="Email" type="email" outlined required />
      <q-btn label="Prijavi se" type="submit" color="primary" />
    </q-form>

    <q-banner v-if="poruka" class="q-mt-md bg-grey-2">
      {{ poruka }}
    </q-banner>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'

const router = useRouter()
const email = ref('')
const poruka = ref('')

async function prijava () {
  try {
    const res = await axios.get('http://localhost:3000/api/korisnici')
    const pronadeni = res.data.find(
      (k) => k.email?.toLowerCase() === email.value.trim().toLowerCase()
    )
    if (!pronadeni) {
      poruka.value = 'Korisnik s tim emailom ne postoji.'
      return
    }
    localStorage.setItem('sifraKorisnika', pronadeni.sifra_korisnika)
    router.push('/profil')
  } catch (err) {
    poruka.value = 'Greška pri prijavi.'
  }
}
</script>