<?php
namespace App;

use App\Controllers\TaskController;
use App\Controllers\UserController;
use App\Models\Task;
use App\Models\User;

class Router {
    private $pdo;
    public function __construct($pdo) { $this->pdo = $pdo; }

    public function handle($uri, $method, $data) {
        header('Content-Type: application/json');
        $taskCtrl = new TaskController(new Task($this->pdo));
        $userCtrl = new UserController(new User($this->pdo));

        switch (true) {
            case $uri === '/':
                echo json_encode([
                    'name' => 'PruebaTecnica API',
                    'version' => '1.0',
                    'endpoints' => ['/health.php','/users','/tasks','/tasks/{id} [PATCH]']
                ]);
                break;
            case $uri === '/tasks' && $method === 'GET':
                $taskCtrl->index(); break;
            case $uri === '/tasks' && $method === 'POST':
                $taskCtrl->store($data); break;
            case preg_match('#^/tasks/(\\d+)$#', $uri, $m) && $method === 'PATCH':
                $taskCtrl->update($m[1], $data); break;
            case $uri === '/users' && $method === 'GET':
                $userCtrl->index(); break;
            case $uri === '/users' && $method === 'POST':
                $userCtrl->store($data); break;
            default:
                http_response_code(404);
                echo json_encode(['error'=>'Not found']);
        }
    }
}
