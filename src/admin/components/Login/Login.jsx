import React, { useEffect } from 'react';

function Login({ onLogin }) {
  useEffect(() => {
    onLogin();
  }, [onLogin]);

  return null; // Render nothing
}

export default Login;
