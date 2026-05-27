// // src/pages/auth/Login.jsx
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include', // ← so Spring Boot can set the HttpOnly cookie
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    data = { accessToken: "...", user: { id, role } }

    login(data.accessToken, data.user);

    // Redirect based on role
    if (data.user.role === 'admin') navigate('/admin/dashboard');
    else if (data.user.role === 'vendor') navigate('/vendor/dashboard');
    else navigate('/');
  };
};