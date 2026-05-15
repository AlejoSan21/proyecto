'use client'

import { useState } from 'react'
import { Plus, Pencil, UserX, Loader2 } from 'lucide-react'
import { saveUser, deleteUser } from '../actions'
import dashStyles from '../dashboard.module.css'

type UserRow = {
  id: string
  name: string
  email: string
  role: string
  active: boolean
}

type Props = {
  users: UserRow[]
  currentUserId: string
  currentRole: string
}

const ROLES = [
  { value: 'EMPLEADO', label: 'Empleado' },
  { value: 'ADMIN', label: 'Administrador' },
  { value: 'SUPERADMIN', label: 'Super Admin' },
]

const emptyForm = {
  id: '',
  name: '',
  email: '',
  password: '',
  role: 'EMPLEADO',
  active: true,
}

export default function UsuariosClient({ users, currentUserId, currentRole }: Props) {
  const [list, setList] = useState(users)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const availableRoles =
    currentRole === 'SUPERADMIN' ? ROLES : ROLES.filter((r) => r.value !== 'SUPERADMIN')

  function openCreate() {
    setForm(emptyForm)
    setError(null)
    setModalOpen(true)
  }

  function openEdit(user: UserRow) {
    setForm({
      id: user.id,
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      active: user.active,
    })
    setError(null)
    setModalOpen(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const fd = new FormData()
    if (form.id) fd.set('id', form.id)
    fd.set('name', form.name)
    fd.set('email', form.email)
    fd.set('role', form.role)
    fd.set('active', String(form.active))
    if (form.password) fd.set('password', form.password)

    const result = await saveUser(fd)
    setLoading(false)

    if (result.error) {
      setError(result.error)
      return
    }

    window.location.reload()
  }

  async function handleDeactivate(id: string) {
    if (!confirm('¿Desactivar este usuario?')) return
    const result = await deleteUser(id)
    if (result.error) {
      setError(result.error)
      return
    }
    setList((prev) => prev.map((u) => (u.id === id ? { ...u, active: false } : u)))
  }

  const roleLabel = (role: string) => ROLES.find((r) => r.value === role)?.label ?? role

  return (
    <div>
      <header className={dashStyles.pageHeader}>
        <h1>Usuarios</h1>
        <p>Administra roles y accesos del equipo</p>
      </header>

      {error && !modalOpen && <div className={dashStyles.alertError}>{error}</div>}

      <div className={dashStyles.toolbar}>
        <p className="text-muted">{list.filter((u) => u.active).length} usuarios activos</p>
        <button type="button" className="btn-primary" onClick={openCreate}>
          <Plus size={18} />
          Nuevo usuario
        </button>
      </div>

      <div className={dashStyles.tableWrap}>
        <table className={dashStyles.table}>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {list.map((user) => (
              <tr key={user.id} style={{ opacity: user.active ? 1 : 0.5 }}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>
                  <span className={dashStyles.badge}>{roleLabel(user.role)}</span>
                </td>
                <td>{user.active ? 'Activo' : 'Inactivo'}</td>
                <td>
                  <div className={dashStyles.actions}>
                    <button
                      type="button"
                      className={dashStyles.btnIcon}
                      onClick={() => openEdit(user)}
                    >
                      <Pencil size={16} />
                    </button>
                    {user.active && user.id !== currentUserId && (
                      <button
                        type="button"
                        className={`${dashStyles.btnIcon} ${dashStyles.btnIconDanger}`}
                        onClick={() => handleDeactivate(user.id)}
                      >
                        <UserX size={16} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className={dashStyles.modalOverlay} onClick={() => setModalOpen(false)}>
          <div className={dashStyles.modal} onClick={(e) => e.stopPropagation()}>
            <h2>{form.id ? 'Editar usuario' : 'Nuevo usuario'}</h2>
            {error && <div className={dashStyles.alertError}>{error}</div>}
            <form onSubmit={handleSubmit} className={dashStyles.formGrid}>
              <div className={dashStyles.formGroup}>
                <label>Nombre</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className={dashStyles.formGroup}>
                <label>Correo</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className={dashStyles.formGroup}>
                <label>Contraseña {form.id && '(dejar vacío para no cambiar)'}</label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!form.id}
                />
              </div>
              <div className={dashStyles.formGroup}>
                <label>Rol</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {availableRoles.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <input
                  type="checkbox"
                  checked={form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Usuario activo
              </label>
              <div className={dashStyles.formActions}>
                <button type="button" className="btn-secondary" onClick={() => setModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? <Loader2 size={18} className={dashStyles.spin} /> : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
