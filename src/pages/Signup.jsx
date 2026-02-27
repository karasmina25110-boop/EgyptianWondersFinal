import React, { useState } from 'react'
import { dbService } from '@/api/dbService'
import { useNavigate } from 'react-router-dom'

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const onSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    try {
      await dbService.auth.signup({ email, password, full_name: name })
      navigate('/')
      window.location.reload()
    } catch (err) {
      setError(err.message || 'Signup failed')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-full max-w-md p-6 bg-white rounded-lg shadow">
        <h2 className="text-2xl font-bold mb-4">Sign up</h2>
        {error && <div className="text-red-600 mb-3">{error}</div>}
        <form onSubmit={onSubmit}>
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">Full name</label>
            <input className="w-full border rounded px-3 py-2" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="mb-3">
            <label className="block text-sm font-medium mb-1">Email</label>
            <input className="w-full border rounded px-3 py-2" value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Password</label>
            <input type="password" className="w-full border rounded px-3 py-2" value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          <button className="w-full bg-primary text-white py-2 rounded" type="submit">Create account</button>
        </form>
        <div className="mt-4 text-sm">
          Already have an account? <a href="/login" className="text-primary">Sign in</a>
        </div>
      </div>
    </div>
  )
}
