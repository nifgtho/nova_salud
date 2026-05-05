DROP DATABASE IF EXISTS botica_nova_salud;
CREATE DATABASE IF NOT EXISTS botica_nova_salud;
USE botica_nova_salud;

CREATE TABLE IF NOT EXISTS categorias (
    id_categoria INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    descripcion TEXT,
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre_usuario VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nombre_completo VARCHAR(100),
    rol ENUM('administrador', 'vendedor', 'cajero', 'farmaceutico') DEFAULT 'vendedor'
);

CREATE TABLE IF NOT EXISTS productos (
    id_producto INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    stock_actual INT DEFAULT 0,
    stock_minimo INT DEFAULT 5,
    id_categoria INT,
    fecha_vencimiento DATE,
    estado ENUM('activo', 'inactivo') DEFAULT 'activo',
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_categoria) REFERENCES categorias(id_categoria)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS alertas (
    id_alerta INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descripcion TEXT,
    tipo ENUM('stock', 'vencimiento', 'sistema', 'venta') DEFAULT 'stock',
    prioridad ENUM('baja', 'media', 'alta') DEFAULT 'media',
    estado ENUM('activa', 'resuelta') DEFAULT 'activa',
    id_producto INT NULL,
    fecha_alerta DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_resolucion DATETIME NULL,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS ventas (
    id_venta INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    cliente_nombre VARCHAR(120),
    cliente_documento VARCHAR(20),
    fecha_venta DATETIME DEFAULT CURRENT_TIMESTAMP,
    total DECIMAL(10, 2) NOT NULL DEFAULT 0,
    estado ENUM('emitida', 'anulada') DEFAULT 'emitida',
    observaciones TEXT,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS detalle_ventas (
    id_detalle INT AUTO_INCREMENT PRIMARY KEY,
    id_venta INT NOT NULL,
    id_producto INT,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    subtotal DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (id_venta) REFERENCES ventas(id_venta)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    FOREIGN KEY (id_producto) REFERENCES productos(id_producto)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS atencion_cliente (
    id_atencion INT AUTO_INCREMENT PRIMARY KEY,
    nombre_cliente VARCHAR(100) NOT NULL,
    dni_cliente VARCHAR(15),
    telefono VARCHAR(20),
    motivo_consulta TEXT NOT NULL,
    respuesta TEXT,
    estado ENUM('pendiente', 'en_atencion', 'completado') DEFAULT 'pendiente',
    id_usuario_atendio INT,
    fecha_registro DATETIME DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario_atendio) REFERENCES usuarios(id_usuario)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

INSERT INTO categorias (nombre, descripcion, estado) VALUES 
('Analgésicos', 'Medicamentos para el alivio del dolor', 'activo'),
('Antibióticos', 'Medicamentos para infecciones bacterianas', 'activo'),
('Vitaminas', 'Suplementos y complejos vitamínicos', 'activo'),
('Cuidado personal', 'Artículos de higiene y cuidado diario', 'activo');

INSERT INTO usuarios (nombre_usuario, password, nombre_completo, rol) VALUES 
('admin', 'admin123', 'Administrador General', 'administrador'),
('pedro', 'pedro123', 'Pedro Vendedor', 'vendedor'),
('lucia', 'lucia123', 'Lucía Farmacéutica', 'farmaceutico');

INSERT INTO productos (nombre, descripcion, precio, stock_actual, stock_minimo, id_categoria, fecha_vencimiento, estado) VALUES 
('Paracetamol 500mg', 'Caja x 100 pastillas', 15.00, 50, 10, 1, '2027-10-30', 'activo'),
('Amoxicilina 500mg', 'Blister x 10 pastillas', 12.50, 5, 10, 2, '2026-09-15', 'activo'),
('Vitamina C', 'Tubo efervescente', 25.00, 30, 5, 3, '2027-04-10', 'activo'),
('Alcohol medicinal', 'Frasco de 1 litro', 18.00, 12, 4, 4, '2028-01-31', 'activo');

INSERT INTO alertas (titulo, descripcion, tipo, prioridad, estado, id_producto) VALUES
('Stock crítico de Amoxicilina', 'El producto está por debajo del stock mínimo.', 'stock', 'alta', 'activa', 2),
('Revisión de precios', 'Actualizar lista de precios del mes.', 'sistema', 'media', 'activa', NULL);

INSERT INTO ventas (id_usuario, cliente_nombre, cliente_documento, fecha_venta, total, estado, observaciones) VALUES
(1, 'Juan Pérez', '12345678', NOW(), 55.00, 'emitida', 'Venta mostrador'),
(2, 'María López', '87654321', NOW(), 37.50, 'emitida', 'Venta con receta');

INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal) VALUES
(1, 1, 2, 15.00, 30.00),
(1, 4, 1, 18.00, 18.00),
(1, 3, 1, 7.00, 7.00),
(2, 2, 1, 12.50, 12.50),
(2, 3, 1, 25.00, 25.00);

INSERT INTO atencion_cliente (nombre_cliente, dni_cliente, telefono, motivo_consulta, respuesta, estado, id_usuario_atendio) VALUES
('Juan Pérez', '12345678', '999111222', 'Consulta por dosis de Paracetamol', 'Se explicó la dosis recomendada según indicación médica.', 'completado', 3),
('María López', '87654321', '988777666', 'Devolución de producto defectuoso', NULL, 'en_atencion', 1),
('Carlos Torres', '11223344', '977888999', 'Consulta sobre disponibilidad de vitaminas', NULL, 'pendiente', 2);
