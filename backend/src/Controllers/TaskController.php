<?php
namespace App\Controllers;

use App\Models\Task;

class TaskController {
    private $model;
    public function __construct(Task $task) { $this->model = $task; }

    public function index() {
        echo json_encode($this->model->all());
    }

    public function store($data) {
        try {
            $id = $this->model->create($data);
            echo json_encode(['success'=>true,'id'=>$id]);
        } catch (\Exception $e) {
            http_response_code(400);
            echo json_encode(['error'=>$e->getMessage()]);
        }
    }

    public function update($id, $data) {
        $this->model->updateStatus($id, $data['status']);
        echo json_encode(['success'=>true]);
    }
}
