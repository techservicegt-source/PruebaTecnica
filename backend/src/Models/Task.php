<?php
namespace App\Models;

use PDO;

class Task {
    private $db;
    public function __construct(PDO $pdo) { $this->db = $pdo; }

    public function all() {
        $stmt = $this->db->query("SELECT t.*, u.username AS assigned_to 
                                  FROM tasks t 
                                  LEFT JOIN users u ON u.id = t.assigned_user_id 
                                  ORDER BY t.due_date");
        return $stmt->fetchAll();
    }

    public function create($data) {
        if ($data['due_date'] < $data['created_at']) {
            throw new \Exception("La fecha de vencimiento no puede ser anterior a la de creación");
        }
        $stmt = $this->db->prepare("INSERT INTO tasks (title,status,created_at,due_date,assigned_user_id) 
                                    VALUES (:title,'pending',:created_at,:due_date,:assigned_user_id)");
        $stmt->execute([
            ':title'=>$data['title'],
            ':created_at'=>$data['created_at'],
            ':due_date'=>$data['due_date'],
            ':assigned_user_id'=>$data['assigned_user_id'] ?: null
        ]);
        return $this->db->lastInsertId();
    }

    public function updateStatus($id, $status) {
        $stmt = $this->db->prepare("UPDATE tasks SET status=:status WHERE id=:id");
        return $stmt->execute([':status'=>$status, ':id'=>$id]);
    }
}
