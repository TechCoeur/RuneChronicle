'use client'

import { useEffect, useState } from 'react'

function format(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins  = Math.floor(diff / 60_000)
  const hours = Math.floor(diff / 3_600_000)
  const days  = Math.floor(diff / 86_400_000)
  if (mins  < 1)   return 'just now'
  if (mins  < 60)  return `${mins}m ago`
  if (hours < 24)  return `${hours}h ago`
  if (days  < 30)  return `${days}d ago`
  return new Date(dateStr).toLocaleDateString()
}

export function TimeAgo({ date }: { date: string }) {
  const [label, setLabel] = useState(format(date))
  useEffect(() => {
    const id = setInterval(() => setLabel(format(date)), 60_000)
    return () => clearInterval(id)
  }, [date])
  return (
    <time dateTime={date} title={new Date(date).toLocaleString()} className="text-muted text-xs">
      {label}
    </time>
  )
}
