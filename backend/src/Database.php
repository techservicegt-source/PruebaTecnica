<?php
namespace App;

use PDO;
use PDOException;

class Database {
    private $pdo;

    public function __construct() {
        // Carga config desde backend/db.php si existe; fallback a variables de entorno
        $cfg = [];
        $cfgPath = __DIR__ . '/../db.php';
        if (file_exists($cfgPath)) {
            $cfg = include $cfgPath;
        }
        $host = $cfg['host'] ?? (getenv('DB_HOST') ?: '127.0.0.1');
        $db   = $cfg['db']   ?? (getenv('DB_NAME') ?: 'task_management');
        $user = $cfg['user'] ?? (getenv('DB_USER') ?: 'root');
        $pass = $cfg['pass'] ?? (getenv('DB_PASS') ?: 'root');
        $charset = $cfg['charset'] ?? 'utf8mb4';

        $dsn = "mysql:host=$host;dbname=$db;charset=$charset";
        try {
            $this->pdo = new PDO($dsn, $user, $pass, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            ]);
        } catch (PDOException $e) {
            http_response_code(500);{"error";"Not found";}
            echo json_encode(['error' => 'DB connection failed']);
            exit;
        }
    }

    public function getConnection() {
        return $this->pdo;
    }
}
