CREATE DATABASE IF NOT EXISTS task_management CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE task_management;


-- Usuarios
CREATE TABLE IF NOT EXISTS users (
id INT AUTO_INCREMENT PRIMARY KEY,
username VARCHAR(100) NOT NULL UNIQUE,
is_admin TINYINT(1) NOT NULL DEFAULT 0,
created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;


-- Tareas
CREATE TABLE IF NOT EXISTS tasks (
id INT AUTO_INCREMENT PRIMARY KEY,
title VARCHAR(255) NOT NULL,
status ENUM('pending','completed') NOT NULL DEFAULT 'pending',
created_at DATE NOT NULL,
due_date DATE NOT NULL,
assigned_user_id INT DEFAULT NULL,
FOREIGN KEY (assigned_user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;


-- Datos de prueba: al menos 3 usuarios (1 admin) y 5 tareas
INSERT INTO users (username, is_admin) VALUES
('Carlos', 1), -- admin
('Alberto', 0),
('Juan', 0);


-- Tareas (algunas vencidas, otras futuras)
INSERT INTO tasks (title, status, created_at, due_date, assigned_user_id) VALUES
('Revisar reporte de ventas', 'pending', '2025-08-01', '2025-08-15', 2), -- vencida
('Implementar endpoint /api/login', 'completed', '2025-08-20', '2025-08-25', 1),
('Diseñar formulario de usuarios', 'pending', '2025-09-01', '2025-09-05', 3), -- vencida
('Agregar validaciones en frontend', 'pending', '2025-09-06', '2025-09-20', 2),
('Preparar documentación para presentación', 'pending', '2025-09-07', '2025-09-30', 1);


-- Consultas SQL:


-- 1) Listar todas las tareas ordenadas por fecha de vencimiento
SELECT t.id, t.title, t.status, t.created_at, t.due_date, u.username AS assigned_to
FROM tasks t
LEFT JOIN users u ON t.assigned_user_id = u.id
ORDER BY t.due_date ASC;


-- 2) Contar cuántas tareas están pendientes y cuántas completadas
SELECT status, COUNT(*) AS total
FROM tasks
GROUP BY status;


-- 3) Mostrar únicamente las tareas atrasadas (fecha vencimiento < fecha actual y estado pendiente)
SELECT t.id, t.title, t.due_date, u.username AS assigned_to
FROM tasks t
LEFT JOIN users u ON t.assigned_user_id = u.id
WHERE t.due_date < CURDATE() AND t.status = 'pending'
ORDER BY t.due_date ASC;


-- 4) Mostrar las tareas asignadas a un usuario específico (usa el id del usuario)
-- Reemplazar :user_id por el id (ej. 2)
SELECT t.*
FROM tasks t
WHERE t.assigned_user_id = 2
ORDER BY t.due_date;


-- 5) Mostrar todas las tareas (solo accesible para el administrador)
-- Nota: el control de acceso se debe implementar en la app; esta consulta devuelve todas las tareas
SELECT t.id, t.title, t.status, t.created_at, t.due_date, u.username AS assigned_to
FROM tasks t
LEFT JOIN users u ON t.assigned_user_id = u.id
ORDER BY t.due_date;