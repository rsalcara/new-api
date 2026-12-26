/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { useEffect, useState } from 'react'

/** Landing accent: Abliterated = orange, Originais = green. */
export type HomeAccent = 'orange' | 'green'

function readInitialAccent(): HomeAccent {
  if (typeof window === 'undefined') return 'orange'
  return new URLSearchParams(window.location.search).get('accent') === 'green'
    ? 'green'
    : 'orange'
}

/**
 * Owns the accent state and mirrors the green theme onto <html> so global
 * primary tokens (header "Entrar" button, ring, etc.) turn green too.
 */
export function useHomeAccent(): [HomeAccent, (accent: HomeAccent) => void] {
  const [accent, setAccentState] = useState<HomeAccent>(readInitialAccent)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('home-theme-green-root', accent === 'green')
    return () => root.classList.remove('home-theme-green-root')
  }, [accent])

  const setAccent = (next: HomeAccent) => {
    setAccentState(next)
    try {
      const url = new URL(window.location.href)
      if (next === 'green') {
        url.searchParams.set('accent', 'green')
      } else {
        url.searchParams.delete('accent')
      }
      window.history.replaceState(
        window.history.state,
        '',
        `${url.pathname}${url.search}${url.hash}`
      )
    } catch {
      // Ignore URL update failures in restricted history environments.
    }
  }

  return [accent, setAccent]
}
