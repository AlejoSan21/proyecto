'use client'

import { useState } from 'react'
import { Mail, MailOpen } from 'lucide-react'
import { markMessageRead } from '../actions'
import { formatDate } from '@/lib/format'
import dashStyles from '../dashboard.module.css'
import styles from './mensajes.module.css'

type Message = {
  id: string
  name: string
  email: string
  message: string
  read: boolean
  createdAt: string
}

type Props = { messages: Message[] }

export default function MensajesClient({ messages }: Props) {
  const [list, setList] = useState(messages)

  async function handleMarkRead(id: string) {
    await markMessageRead(id)
    setList((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)))
  }

  const unread = list.filter((m) => !m.read).length

  return (
    <div>
      <header className={dashStyles.pageHeader}>
        <h1>Mensajes de contacto</h1>
        <p>{unread > 0 ? `${unread} sin leer` : 'Todos los mensajes han sido leídos'}</p>
      </header>

      <div className={styles.list}>
        {list.length === 0 ? (
          <p className={dashStyles.empty}>No hay mensajes aún</p>
        ) : (
          list.map((msg) => (
            <article
              key={msg.id}
              className={`${styles.messageCard} ${!msg.read ? styles.unread : ''}`}
            >
              <div className={styles.messageHeader}>
                <div>
                  <strong>{msg.name}</strong>
                  <a href={`mailto:${msg.email}`} className={styles.email}>
                    {msg.email}
                  </a>
                </div>
                <div className={styles.messageMeta}>
                  <span className="text-muted">{formatDate(msg.createdAt)}</span>
                  {!msg.read && (
                    <button
                      type="button"
                      className={dashStyles.btnIcon}
                      title="Marcar como leído"
                      onClick={() => handleMarkRead(msg.id)}
                    >
                      <MailOpen size={16} />
                    </button>
                  )}
                  {msg.read ? (
                    <MailOpen size={16} className="text-muted" />
                  ) : (
                    <Mail size={16} />
                  )}
                </div>
              </div>
              <p className={styles.messageBody}>{msg.message}</p>
            </article>
          ))
        )}
      </div>
    </div>
  )
}
