<?php
// Router para el servidor embebido de PHP (php -S)
// Sirve archivos estáticos si existen; de lo contrario enruta a index.php
$uri = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$fullPath = __DIR__ . $uri;

if ($uri !== '/' && is_file($fullPath)) {
    return false; // servir archivo estático
}

require __DIR__ . '/index.php';
