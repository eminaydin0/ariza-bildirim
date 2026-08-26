import type { Durum } from './types'

export function formatTarih(iso: string) {
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(iso))
}

export function durumSinifi(durum: Durum) {
  return `badge badge-${durum}`
}

export function sadeceRakam(value: string) {
  return value.replace(/\D/g, '')
}
