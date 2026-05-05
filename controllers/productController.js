const pool = require('../config/db-botica');

exports.getProducts = async (req, res) => {
  try {
    const search = req.query.search ? `%${req.query.search}%` : '%';
    const [rows] = await pool.query(
      `SELECT
        p.id_producto,
        p.nombre,
        p.descripcion,
        p.precio,
        p.stock_actual,
        p.stock_minimo,
        p.fecha_vencimiento,
        p.estado,
        p.id_categoria,
        c.nombre AS categoria,
        CASE WHEN p.stock_actual <= p.stock_minimo THEN 'REPOSICION' ELSE 'DISPONIBLE' END AS condicion_stock
      FROM productos p
      LEFT JOIN categorias c ON c.id_categoria = p.id_categoria
      WHERE p.nombre LIKE ? OR COALESCE(c.nombre, '') LIKE ?
      ORDER BY p.id_producto DESC`,
      [search, search]
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'No se pudieron obtener los productos.', error: error.message });
  }
};

exports.createProduct = async (req, res) => {
  try {
    const { nombre, descripcion, precio, stock_actual, stock_minimo, id_categoria, fecha_vencimiento, estado } = req.body;

    if (!nombre || precio === undefined || precio === '') {
      return res.status(400).json({ message: 'Nombre y precio son obligatorios.' });
    }

    const [result] = await pool.query(
      `INSERT INTO productos
      (nombre, descripcion, precio, stock_actual, stock_minimo, id_categoria, fecha_vencimiento, estado)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        nombre,
        descripcion || null,
        Number(precio),
        Number(stock_actual || 0),
        Number(stock_minimo || 5),
        id_categoria ? Number(id_categoria) : null,
        fecha_vencimiento || null,
        estado || 'activo'
      ]
    );

    res.status(201).json({ message: 'Producto creado correctamente.', id_producto: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo crear el producto.', error: error.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, descripcion, precio, stock_actual, stock_minimo, id_categoria, fecha_vencimiento, estado } = req.body;

    if (!nombre || precio === undefined || precio === '') {
      return res.status(400).json({ message: 'Nombre y precio son obligatorios.' });
    }

    const [result] = await pool.query(
      `UPDATE productos
       SET nombre = ?, descripcion = ?, precio = ?, stock_actual = ?, stock_minimo = ?,
           id_categoria = ?, fecha_vencimiento = ?, estado = ?
       WHERE id_producto = ?`,
      [
        nombre,
        descripcion || null,
        Number(precio),
        Number(stock_actual || 0),
        Number(stock_minimo || 5),
        id_categoria ? Number(id_categoria) : null,
        fecha_vencimiento || null,
        estado || 'activo',
        Number(id)
      ]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }

    res.json({ message: 'Producto actualizado correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo actualizar el producto.', error: error.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM productos WHERE id_producto = ?', [Number(id)]);

    if (!result.affectedRows) {
      return res.status(404).json({ message: 'Producto no encontrado.' });
    }

    res.json({ message: 'Producto eliminado correctamente.' });
  } catch (error) {
    res.status(500).json({ message: 'No se pudo eliminar el producto.', error: error.message });
  }
};
