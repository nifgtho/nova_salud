const pool = require('../config/db-botica');

exports.getAlerts = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT a.*, p.nombre AS producto_nombre
       FROM alertas a
       LEFT JOIN productos p ON p.id_producto = a.id_producto
       ORDER BY a.fecha_alerta DESC, a.id_alerta DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'No se pudieron obtener las alertas.', error: error.message });
  }
};

exports.createAlert = async (req, res) => {
  try {
    const { titulo, descripcion, tipo, prioridad, estado, id_producto, fecha_alerta } = req.body;
    if (!titulo) {
      return res.status(400).json({ message: 'El título de la alerta es obligatorio.' });
    }
    const [result] = await pool.query(
      `INSERT INTO alertas (titulo, descripcion, tipo, prioridad, estado, id_producto, fecha_alerta)
       VALUES (?, ?, ?, ?, ?, ?, COALESCE(?, NOW()))`,
      [titulo, descripcion || null, tipo || 'stock', prioridad || 'media', estado || 'activa', id_producto ? Number(id_producto) : null, fecha_alerta || null]
    );
    res.status(201).json({ message: 'Alerta creada correctamente.', id_alerta: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo crear la alerta.', error: error.message });
  }
};

exports.updateAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { titulo, descripcion, tipo, prioridad, estado, id_producto, fecha_alerta } = req.body;
    if (!titulo) {
      return res.status(400).json({ message: 'El título de la alerta es obligatorio.' });
    }
    const [result] = await pool.query(
      `UPDATE alertas
       SET titulo = ?, descripcion = ?, tipo = ?, prioridad = ?, estado = ?, id_producto = ?,
           fecha_alerta = COALESCE(?, fecha_alerta),
           fecha_resolucion = CASE WHEN ? = 'resuelta' THEN NOW() ELSE NULL END
       WHERE id_alerta = ?`,
      [titulo, descripcion || null, tipo || 'stock', prioridad || 'media', estado || 'activa', id_producto ? Number(id_producto) : null, fecha_alerta || null, estado || 'activa', Number(id)]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Alerta no encontrada.' });
    }
    res.json({ message: 'Alerta actualizada correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo actualizar la alerta.', error: error.message });
  }
};

exports.deleteAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM alertas WHERE id_alerta = ?', [Number(id)]);
    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Alerta no encontrada.' });
    }
    res.json({ message: 'Alerta eliminada correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo eliminar la alerta.', error: error.message });
  }
};
