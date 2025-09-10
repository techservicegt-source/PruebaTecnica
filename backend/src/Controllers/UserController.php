<?php
namespace App\Controllers;

use App\Models\User;

class UserController {
    private $model;
    public function __construct(User $user) { $this->model = $user; }

    public function index() {
        echo json_encode($this->model->all());
    }

    public function store($data) {
        $id = $this->model->create($data);
        echo json_encode(['success'=>true,'id'=>$id]);
    }
}
