const pool = require('../config/db-botica');

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Usuario y contraseña son obligatorios.' });
    }

    const [rows] = await pool.query(
      `SELECT id_usuario, nombre_usuario, nombre_completo, rol
       FROM usuarios
       WHERE nombre_usuario = ? AND password = ?
       LIMIT 1`,
      [username, password]
    );

    if (!rows.length) {
      return res.status(401).json({ message: 'Credenciales incorrectas.' });
    }

    return res.json({
      message: 'Inicio de sesión correcto.',
      user: rows[0]
    });
  } catch (error) {
    return res.status(500).json({ message: 'Error al iniciar sesión.', error: error.message });
  }
};
