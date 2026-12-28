import { Navigate } from 'react-router-dom'
import { useToken } from '../utils/session'

function ProtectedRoute({ children }) {
    const token = useToken()

    if (!token) {
        return <Navigate to="/login" />
    }
    return children
}

export default ProtectedRoute
