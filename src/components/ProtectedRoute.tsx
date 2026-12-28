import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useToken } from '../utils/session'

function ProtectedRoute({ children }: { children: ReactNode }) {
    const token = useToken()

    if (!token) {
        return <Navigate to="/login" />
    }
    return children
}

export default ProtectedRoute
