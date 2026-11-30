<?php

namespace App\Policies;

use App\Models\Seminar;
use App\Models\User;

class SeminarPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->isAdmin();
    }

    public function view(User $user, Seminar $seminar): bool
    {
        return $user->isAdmin();
    }

    public function create(User $user): bool
    {
        return $user->isAdmin();
    }

    public function update(User $user, Seminar $seminar): bool
    {
        return $user->isAdmin();
    }

    public function delete(User $user, Seminar $seminar): bool
    {
        return $user->isAdmin();
    }
}
