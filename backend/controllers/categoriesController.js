const pool = require('../config/db-botica');

exports.getCategories = async (_req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT c.*, COUNT(p.id_producto) AS total_productos
       FROM categorias c
       LEFT JOIN productos p ON p.id_categoria = c.id_categoria
       GROUP BY c.id_categoria
       ORDER BY c.id_categoria DESC`
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'No se pudieron obtener las categorías.', error: error.message });
  }
};

exports.createCategory = async (req, res) => {
  try {
    const { nombre, descripcion, estado } = req.body;
    if (!nombre) {
      return res.status(400).json({ message: 'El nombre de la categoría es obligatorio.' });
    }
    const [result] = await pool.query(
      'INSERT INTO categorias (nombre, descripcion, estado) VALUES (?, ?, ?)',
      [nombre, descripcion || null, estado || 'activo']
    );
    res.status(201).json({ message: 'Categoría creada correctamente.', id_categoria: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo crear la categoría.', error: error.message });
  }
};

exports.updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, estado } = req.body;
    if (!nombre) {
      return res.status(400).json({ message: 'El nombre de la categoría es obligatorio.' });
    }
    const [result] = await pool.query(
      'UPDATE categorias SET nombre = ?, descripcion = ?, estado = ? WHERE id_categoria = ?',
      [nombre, descripcion || null, estado || 'activo', Number(id)]
    );
    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Categoría no encontrada.' });
    }
    res.json({ message: 'Categoría actualizada correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo actualizar la categoría.', error: error.message });
  }
};

exports.deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const [[category]] = await pool.query('SELECT COUNT(*) AS total FROM productos WHERE id_categoria = ?', [Number(id)]);
    if (Number(category.total) > 0) {
      return res.status(400).json({ message: 'No puedes eliminar una categoría con productos asociados.' });
    }
    const [result] = await pool.query('DELETE FROM categorias WHERE id_categoria = ?', [Number(id)]);
    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Categoría no encontrada.' });
    }
    res.json({ message: 'Categoría eliminada correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo eliminar la categoría.', error: error.message });
  }
};
