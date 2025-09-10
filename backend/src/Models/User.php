<?php
namespace App\Models;

use PDO;

class User {
    private $db;
    public function __construct(PDO $pdo) { $this->db = $pdo; }

    public function all() {
        $stmt = $this->db->query("SELECT * FROM users ORDER BY id");
        return $stmt->fetchAll();
    }

    public function create($data) {
        $stmt = $this->db->prepare("INSERT INTO users (username,is_admin) VALUES (:username,:is_admin)");
        $stmt->execute([
            ':username'=>$data['username'],
            ':is_admin'=>$data['is_admin'] ? 1 : 0
        ]);
        return $this->db->lastInsertId();
    }
}
