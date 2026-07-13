<?php

namespace App\Repositories;

use App\Models\Task;
use App\Models\Project;

class TaskRepository
{
    public function getByProject(Project $project)
    {
        return Task::where('project_id', $project->id)
                   ->orderBy('created_at', 'desc')
                   ->get();
    }

    public function create(array $data)
    {
        return Task::create($data);
    }

    public function update(Task $task, array $data)
    {
        $task->update($data);
        return $task->fresh();
    }

    public function delete(Task $task)
    {
        return $task->delete();
    }

    public function find($id)
    {
        return Task::findOrFail($id);
    }
}