const pool = require('../config/db-botica');

exports.getTickets = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, u.nombre_completo, u.nombre_usuario
       FROM atencion_cliente a
       LEFT JOIN usuarios u ON u.id_usuario = a.id_usuario_atendio
       ORDER BY a.fecha_registro DESC, a.id_atencion DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'No se pudo obtener la atención al cliente.', error: error.message });
  }
};

exports.createTicket = async (req, res) => {
  try {
    const { nombre_cliente, dni_cliente, telefono, motivo_consulta, respuesta, estado, id_usuario_atendio } = req.body;
    if (!nombre_cliente || !motivo_consulta) {
      return res.status(400).json({ message: 'Nombre del cliente y motivo son obligatorios.' });
    }
    const [result] = await pool.query(
      `INSERT INTO atencion_cliente
       (nombre_cliente, dni_cliente, telefono, motivo_consulta, respuesta, estado, id_usuario_atendio)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nombre_cliente, dni_cliente || null, telefono || null, motivo_consulta, respuesta || null, estado || 'pendiente', id_usuario_atendio ? Number(id_usuario_atendio) : null]
    );
    res.status(201).json({ message: 'Atención registrada correctamente.', id_atencion: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo registrar la atención.', error: error.message });
  }
};

exports.updateTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre_cliente, dni_cliente, telefono, motivo_consulta, respuesta, estado, id_usuario_atendio } = req.body;
    if (!nombre_cliente || !motivo_consulta) {
      return res.status(400).json({ message: 'Nombre del cliente y motivo son obligatorios.' });
    }
    const [result] = await pool.query(
      `UPDATE atencion_cliente
       SET nombre_cliente = ?, dni_cliente = ?, telefono = ?, motivo_consulta = ?, respuesta = ?,
           estado = ?, id_usuario_atendio = ?
       WHERE id_atencion = ?`,
      [nombre_cliente, dni_cliente || null, telefono || null, motivo_consulta, respuesta || null, estado || 'pendiente', id_usuario_atendio ? Number(id_usuario_atendio) : null, Number(id)]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Registro de atención no encontrado.' });
    }
    res.json({ message: 'Atención actualizada correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo actualizar la atención.', error: error.message });
  }
};

exports.deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM atencion_cliente WHERE id_atencion = ?', [Number(id)]);
    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Registro de atención no encontrado.' });
    }
    res.json({ message: 'Atención eliminada correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo eliminar la atención.', error: error.message });
  }
};
