interface Filing {
  label: string
  number: string | null
  href: string | null
}

export const filings: Filing[] = [
  { label: 'ICP备案号', number: null, href: null },
  { label: '公安备案号', number: null, href: null },
]
