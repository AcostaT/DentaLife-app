import { useState } from 'react';
import { supabase } from '../utils/supabaseClient';
import toast from 'react-hot-toast';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const logoUrl =
    'https://kiemucisznrkmsxttilr.supabase.co/storage/v1/object/public/logos/logo.png';

  // Iniciar sesión
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      toast.error('❌ ' + error.message);
    } else {
      toast.success('✅ Bienvenido');
      onLogin(data.session);
    }
    setLoading(false);
  };

  // Registrarse
  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.auth.signUp({ email, password });

    if (error) {
      toast.error('❌ ' + error.message);
    } else {
      toast.success('✅ Revisa tu correo para confirmar la cuenta');
    }
    setLoading(false);
  };

  // Recuperar contraseña
  const handleResetPassword = async () => {
    if (!email) {
      toast.error('Ingresa tu correo para restablecer la contraseña');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin + '/reset-password',
    });
    if (error) {
      toast.error('❌ ' + error.message);
    } else {
      toast.success('📩 Revisa tu correo para restablecer la contraseña');
    }
    setLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-500 to-indigo-600">
      <div className="bg-white shadow-lg rounded-xl p-8 w-full max-w-md flex flex-col items-center">
        {/* Logo */}
        <img
          src={logoUrl}
          alt="Logo Consultorio Dental"
          className="w-100 h-auto mb-6"
          loading="lazy"
        />

        {/* Título */}
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">
          Bienvenido 👋
        </h2>

        {/* Formulario */}
        <form className="space-y-4 w-full">
          <input
            type="email"
            placeholder="Correo electrónico"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          {/* Botón Iniciar Sesión */}
          <button
            type="submit"
            onClick={handleLogin}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition"
          >
            {loading ? 'Cargando...' : 'Iniciar Sesión'}
          </button>

          {/* Botón Registrarse */}
          <button
            type="button"
            onClick={handleSignup}
            disabled={loading}
            className="w-full bg-gray-200 text-gray-700 py-3 rounded-lg hover:bg-gray-300 transition"
          >
            Registrarse
          </button>

          {/* Olvidé mi contraseña */}
          <p
            onClick={handleResetPassword}
            className="text-sm text-blue-600 hover:underline cursor-pointer text-center mt-2"
          >
            ¿Olvidaste tu contraseña?
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;