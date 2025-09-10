# T# Task Management App

Aplicación para gestionar tareas y usuarios con PHP + MySQL, con fallback en localStorage.

---

## Requisitos

- PHP 8.x
- MySQL / MariaDB
- Navegador moderno
- Git (opcional)

---

## Instalación

1. Clonar el repositorio:

    git clone https://github.com/cjuarez5903/task-management-app.git

    cd task-management-app

3. Crear la base de datos y tablas:

    CREATE DATABASE task_management;
    -- luego importar DB.sql usando tu cliente MySQL favorito

4. Configurar credenciales en `backend/db.php`:

    <?php
    return [
      'host' => '127.0.0.1',
      'db' => 'task_management',
      'user' => 'root',
      'pass' => 'tu_password',
      'charset' => 'utf8mb4'
    ];

---

## Ejecución

### Backend PHP (PruebaTecnica\backend)

    cd backend
    php -S 127.0.0.1:3000 -t public public\router.php

### Frontend

Abrir en el navegador:

    http://127.0.0.1:3000/app/index.html

La aplicación detecta automáticamente la conexión a la base de datos.  
Si no hay conexión, usa **localStorage** como fallback.

---

## Funcionalidad

- Listar, crear y actualizar tareas y usuarios
- Validaciones:
  - Título ≥ 3 caracteres
  - Fecha de vencimiento ≥ fecha de creación
  - Usuario asignado válido
- Marcar tareas como completadas o reabrir
- Destacar tareas vencidas
- Fallback a localStorage si la BD no está disponible



