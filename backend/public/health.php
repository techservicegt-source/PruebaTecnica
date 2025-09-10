<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // útil en desarrollo

require_once __DIR__ . '/../src/Database.php';

use App\Database;

try {
    $pdo = (new Database())->getConnection();

    // Probar consulta básica
    $okRow = $pdo->query('SELECT 1 AS ok')->fetch();

    // Probar acceso a tablas (si existen)
    $usersCount = null; $tasksCount = null;
    try { $usersCount = $pdo->query('SELECT COUNT(*) AS c FROM users')->fetch()['c'] ?? null; } catch (\Throwable $e) {}
    try { $tasksCount = $pdo->query('SELECT COUNT(*) AS c FROM tasks')->fetch()['c'] ?? null; } catch (\Throwable $e) {}

    echo json_encode([
        'success' => true,
        'db_ok' => isset($okRow['ok']) && (int)$okRow['ok'] === 1,
        'users_count' => $usersCount,
        'tasks_count' => $tasksCount,
    ]);
} catch (\Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}
