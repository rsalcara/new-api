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

/**
 * Canonical vendor names for legacy Chinese display names created by older
 * default vendor mappings or upstream metadata imports. Canonical names are
 * brand names that can be localized through the locale catalogs.
 */
const VENDOR_NAME_ALIASES: Record<string, string> = {
  智谱: 'Zhipu',
  阿里巴巴: 'Alibaba',
  百度: 'Baidu',
  讯飞: 'iFlytek',
  腾讯: 'Tencent',
  字节跳动: 'ByteDance',
  快手: 'Kuaishou',
  即梦: 'Jimeng',
  零一万物: '01.AI',
  微软: 'Microsoft',
}

export function localizeVendorName(
  name: string | null | undefined,
  translate: (key: string) => string
): string {
  const trimmed = (name ?? '').trim()
  if (!trimmed) return ''
  const canonical = VENDOR_NAME_ALIASES[trimmed] ?? trimmed
  return translate(canonical)
}
