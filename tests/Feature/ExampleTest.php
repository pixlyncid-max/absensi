<?php

namespace Tests\Feature;

use App\Models\Seminar;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_root_redirects_to_active_seminar_when_available(): void
    {
        $seminar = Seminar::factory()->acceptingAttendance()->create([
            'slug' => 'seminar-aktif-utama',
        ]);

        $this->get('/')
            ->assertRedirect("/s/{$seminar->slug}");
    }

    public function test_root_shows_friendly_status_page_when_no_active_seminar(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Public/SeminarStatus')
                ->where('reason', 'no_active_seminar'));
    }
}
